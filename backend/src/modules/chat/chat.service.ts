import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Observable } from 'rxjs';
import { ChatOpenAI, OpenAIEmbeddings } from '@langchain/openai';
import { Chroma } from '@langchain/community/vectorstores/chroma';
import { StringOutputParser } from '@langchain/core/output_parsers';
import { ChatPromptTemplate } from '@langchain/core/prompts';
import {
  RunnableSequence,
  RunnablePassthrough,
} from '@langchain/core/runnables';
import { Document } from '@langchain/core/documents';

@Injectable()
export class ChatService {
  private readonly logger = new Logger(ChatService.name);

  constructor(private readonly config: ConfigService) {}

  processChat(message: string, kbId: string): Observable<{ data: string }> {
    return new Observable((subscriber) => {
      void (async () => {
        try {
          const chromaUrl = this.config.get<string>(
            'CHROMA_URL',
            'http://localhost:8000',
          );

          const embeddings = new OpenAIEmbeddings();
          const vectorStore = new Chroma(embeddings, {
            collectionName: `kb-${kbId}`,
            url: chromaUrl,
          });

          const retriever = vectorStore.asRetriever(4);

          const llm = new ChatOpenAI({
            modelName: 'gpt-5.4-mini',
            temperature: 0.5,
            topP: 1,
            streaming: true,
          });

          const systemTemplate = [
            `You are a helpful assistant.`,
            `Use the following context to answer the user's question.`,
            `If you don't know the answer, just say "I don't know".`,
            `Context: {context}`,
          ].join('\n');

          const prompt = ChatPromptTemplate.fromMessages([
            ['system', systemTemplate],
            ['human', '{input}'],
          ]);

          const formatDocs = (docs: Document[]) =>
            docs.map((doc) => doc.pageContent).join('\n\n');

          const chain = RunnableSequence.from([
            {
              context: retriever.pipe(formatDocs),
              input: new RunnablePassthrough(),
            },
            prompt,
            llm,
            new StringOutputParser(),
          ]);

          const stream = await chain.stream(message);

          for await (const chunk of stream) {
            if (chunk) {
              subscriber.next({ data: JSON.stringify({ text: chunk }) });
            }
          }

          subscriber.next({ data: JSON.stringify({ done: true }) });
          subscriber.complete();
        } catch (error) {
          this.logger.error('Error generating chat stream', error);
          subscriber.error(error);
        }
      })();
    });
  }
}
