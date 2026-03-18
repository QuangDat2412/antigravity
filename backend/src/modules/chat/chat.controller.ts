import { Controller, Post, Body, Sse } from '@nestjs/common';
import { ChatService } from './chat.service';
import { Observable } from 'rxjs';
import { ApiTags, ApiOperation } from '@nestjs/swagger';

@ApiTags('chat')
@Controller('chat')
export class ChatController {
  constructor(private readonly chatService: ChatService) {}

  @Post()
  @ApiOperation({ summary: 'Send message to KB and get SSE stream back' })
  @Sse()
  chatStream(
    @Body('message') message: string,
    @Body('kbId') kbId: string,
  ): Observable<{ data: string }> {
    return this.chatService.processChat(message, kbId);
  }
}
