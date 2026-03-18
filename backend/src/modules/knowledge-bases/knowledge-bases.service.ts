import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateKnowledgeBaseDto } from './dto/create-knowledge-base.dto';

// Default user id used as a placeholder until auth is fully wired up
const DEFAULT_USER_ID = 'default-user-id';

@Injectable()
export class KnowledgeBasesService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll() {
    const items = await this.prisma.knowledgeBase.findMany({
      where: { userId: DEFAULT_USER_ID },
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        name: true,
        createdAt: true,
        _count: { select: { documents: true } },
      },
    });

    return {
      message: 'Knowledge bases retrieved',
      data: items.map((kb) => ({
        id: kb.id,
        name: kb.name,
        createdAt: kb.createdAt,
        docsCount: kb._count.documents,
      })),
    };
  }

  async create(dto: CreateKnowledgeBaseDto) {
    // Ensure default user exists (idempotent upsert)
    await this.prisma.user.upsert({
      where: { id: DEFAULT_USER_ID },
      update: {},
      create: { id: DEFAULT_USER_ID, email: 'default@localhost' },
    });

    const kb = await this.prisma.knowledgeBase.create({
      data: { name: dto.name, userId: DEFAULT_USER_ID },
      select: { id: true, name: true, createdAt: true },
    });

    return { message: 'Knowledge base created', data: kb };
  }

  async findDocuments(id: string) {
    const docs = await this.prisma.document.findMany({
      where: { kbId: id },
      orderBy: { createdAt: 'desc' },
      select: { id: true, filename: true, status: true, createdAt: true },
    });

    return { message: 'Documents retrieved', data: docs };
  }
}
