import {
  Body,
  Controller,
  Get,
  Post,
  Query,
  Res,
  UseGuards,
} from '@nestjs/common';
import { ConversationsService } from './conversations.service';
import { ChatMessageDto } from './dto/chat-message.dto';
import { FakeAuthGuard } from '../common/fake-auth.guard';
import type { Response } from 'express';

@Controller('chat')
@UseGuards(FakeAuthGuard)
export class ConversationsController {
  constructor(private readonly conversationsService: ConversationsService) {}

  @Post('message')
  async message(@Body() payload: ChatMessageDto) {
    return this.conversationsService.message(payload);
  }

  @Get('stream')
  async stream(
    @Query('question') question: string,
    @Query('conversationId') conversationId: string | undefined,
    @Res() res: Response,
  ) {
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache, no-transform');
    res.setHeader('Connection', 'keep-alive');
    res.flushHeaders();

    if (!question || question.trim().length < 3) {
      res.write(
        `event: error\ndata: ${JSON.stringify({ message: 'question debe tener al menos 3 caracteres' })}\n\n`,
      );
      res.end();
      return;
    }

    const payload: ChatMessageDto = {
      question,
      conversationId,
    };

    try {
      const finalPayload = await this.conversationsService.streamMessage(
        payload,
        (token) => {
          res.write(`event: token\ndata: ${JSON.stringify({ token })}\n\n`);
        },
      );

      res.write(`event: done\ndata: ${JSON.stringify(finalPayload)}\n\n`);
      res.end();
    } catch (error) {
      res.write(
        `event: error\ndata: ${JSON.stringify({ message: String(error) })}\n\n`,
      );
      res.end();
    }
  }
}
