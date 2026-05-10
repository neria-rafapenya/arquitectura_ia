import { Module } from '@nestjs/common';
import { ConversationsController } from './conversations.controller';
import { ConversationsService } from './conversations.service';
import { RetrievalModule } from '../retrieval/retrieval.module';
import { PromptsModule } from '../prompts/prompts.module';
import { AiProvidersModule } from '../ai-providers/ai-providers.module';

@Module({
  imports: [RetrievalModule, PromptsModule, AiProvidersModule],
  controllers: [ConversationsController],
  providers: [ConversationsService],
})
export class ConversationsModule {}
