import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  ParseUUIDPipe,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiCreatedResponse,
  ApiOkResponse,
} from '@nestjs/swagger';
import { KnowledgeBasesService } from './knowledge-bases.service';
import { CreateKnowledgeBaseDto } from './dto/create-knowledge-base.dto';

@ApiTags('knowledge-bases')
@Controller('knowledge-bases')
export class KnowledgeBasesController {
  constructor(private readonly kbService: KnowledgeBasesService) {}

  @Get()
  @ApiOperation({ summary: 'List all knowledge bases' })
  @ApiOkResponse({ description: 'List of knowledge bases' })
  findAll() {
    return this.kbService.findAll();
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Create a knowledge base' })
  @ApiCreatedResponse({ description: 'Knowledge base created' })
  create(@Body() dto: CreateKnowledgeBaseDto) {
    return this.kbService.create(dto);
  }

  @Get(':id/documents')
  @ApiOperation({ summary: 'List documents in a knowledge base' })
  @ApiOkResponse({ description: 'List of documents' })
  findDocuments(@Param('id', ParseUUIDPipe) id: string) {
    return this.kbService.findDocuments(id);
  }
}
