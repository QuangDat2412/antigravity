import { Module } from '@nestjs/common';
import { DocumentsController } from './documents.controller';
import { DocumentsService } from './documents.service';
import { DocumentWorker } from './document.worker';
import { PrismaModule } from '../../prisma/prisma.module';
import { BullModule } from '@nestjs/bullmq';

@Module({
  imports: [
    PrismaModule,
    BullModule.registerQueue({
      name: 'document-ingestion',
    }),
  ],
  controllers: [DocumentsController],
  providers: [DocumentsService, DocumentWorker],
})
export class DocumentsModule {}
