import { Injectable, NotFoundException } from '@nestjs/common';
import { Queue } from 'bullmq';
import { InjectQueue } from '@nestjs/bullmq';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class DocumentsService {
  constructor(
    private prisma: PrismaService,
    @InjectQueue('document-ingestion') private documentQueue: Queue,
  ) {}

  async processUpload(file: Express.Multer.File, kbId: string) {
    const kb = await this.prisma.knowledgeBase.findUnique({
      where: { id: kbId },
    });
    if (!kb) {
      throw new NotFoundException('Knowledge base not found');
    }

    const document = await this.prisma.document.create({
      data: {
        filename: file.originalname,
        kbId,
        status: 'PENDING',
      },
    });

    await this.documentQueue.add('ingest-document', {
      documentId: document.id,
      kbId,
      fileBuffer: file.buffer.toString('base64'),
      mimeType: file.mimetype,
    });

    return {
      message: 'Document uploaded and queued for processing',
      data: document,
    };
  }
}
