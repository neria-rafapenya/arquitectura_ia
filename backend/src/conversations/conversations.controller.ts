import {
  Body,
  Controller,
  Get,
  Post,
  Query,
  Req,
  Res,
  UseGuards,
} from '@nestjs/common';
import { ConversationsService } from './conversations.service';
import { ChatMessageDto } from './dto/chat-message.dto';
import { FakeAuthGuard } from '../common/fake-auth.guard';
import type { Request } from 'express';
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
    @Req() req: Request,
    @Res() res: Response,
  ) {
    const requestOrigin = req.headers.origin;
    if (requestOrigin) {
      res.setHeader('Access-Control-Allow-Origin', requestOrigin);
      res.setHeader('Vary', 'Origin');
    } else {
      res.setHeader('Access-Control-Allow-Origin', '*');
    }

    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache, no-transform');
    res.setHeader('Connection', 'keep-alive');
    res.setHeader('X-Accel-Buffering', 'no');
    res.flushHeaders();

    // Send an early event so proxies know the stream is alive.
    res.write(`event: ready\ndata: ${JSON.stringify({ ok: true })}\n\n`);

    const keepAlive = setInterval(() => {
      res.write(': keepalive\n\n');
    }, 15000);

    const cleanup = () => clearInterval(keepAlive);
    req.on('close', cleanup);

    if (!question || question.trim().length < 3) {
      res.write(
        `event: error\ndata: ${JSON.stringify({ message: 'question debe tener al menos 3 caracteres' })}\n\n`,
      );
      cleanup();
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
      cleanup();
      res.end();
    } catch (error) {
      res.write(
        `event: error\ndata: ${JSON.stringify({ message: error instanceof Error ? error.message : String(error) })}\n\n`,
      );
      cleanup();
      res.end();
    }
  }
}
