import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Job } from 'bullmq';
import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../../prisma/prisma.service';
import { RecursiveCharacterTextSplitter } from '@langchain/textsplitters';
import { OpenAIEmbeddings } from '@langchain/openai';
import { Chroma } from '@langchain/community/vectorstores/chroma';
import { PDFParse } from 'pdf-parse';
import * as mammoth from 'mammoth';

interface DocumentJobData {
  documentId: string;
  kbId: string;
  fileBuffer: string;
  mimeType: string;
}

@Processor('document-ingestion')
@Injectable()
export class DocumentWorker extends WorkerHost {
  private readonly logger = new Logger(DocumentWorker.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly config: ConfigService,
  ) {
    super();
  }

  async process(job: Job<DocumentJobData, void, string>): Promise<void> {
    const { documentId, kbId, fileBuffer, mimeType } = job.data;
    this.logger.log(`Processing document ${documentId} for KB ${kbId}`);

    try {
      await this.prisma.document.update({
        where: { id: documentId },
        data: { status: 'PROCESSING' },
      });

      const buffer = Buffer.from(fileBuffer, 'base64');
      const uint8 = new Uint8Array(buffer);
      let text = '';

      if (mimeType === 'application/pdf') {
        const data = new PDFParse(uint8);
        text = (await data.getText()).text;
      } else if (
        mimeType ===
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
      ) {
        const result = await mammoth.extractRawText({ buffer });
        text = result.value;
      } else {
        text = buffer.toString('utf-8');
      }

      this.logger.log(`Extracted text length: ${text.length}`);

      const splitter = new RecursiveCharacterTextSplitter({
        chunkSize: 1000,
        chunkOverlap: 200,
      });

      const output = await splitter.createDocuments(
        [text],
        [{ documentId, kbId }],
      );

      // NOTE: Ensure OpenAI API Key is in .env for this to work
      const embeddings = new OpenAIEmbeddings();

      const vectorStore = new Chroma(embeddings, {
        collectionName: `kb-${kbId}`,
        url: this.config.get<string>('CHROMA_URL', 'http://localhost:8000'),
      });

      await vectorStore.addDocuments(output);

      await this.prisma.document.update({
        where: { id: documentId },
        data: { status: 'COMPLETED' },
      });

      this.logger.log(`Successfully completed document ${documentId}`);
    } catch (error) {
      this.logger.error(`Error processing document ${documentId}`, error);
      await this.prisma.document.update({
        where: { id: documentId },
        data: { status: 'FAILED' },
      });
      throw error;
    }
  }
}
