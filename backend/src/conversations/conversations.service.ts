import { Injectable, Logger } from '@nestjs/common';
import { v4 as uuidv4 } from 'uuid';
import { RetrievalService } from '../retrieval/retrieval.service';
import { PromptsService } from '../prompts/prompts.service';
import { AiProvidersService } from '../ai-providers/ai-providers.service';
import { ChatMessageDto } from './dto/chat-message.dto';

@Injectable()
export class ConversationsService {
  private readonly logger = new Logger(ConversationsService.name);

  constructor(
    private readonly retrievalService: RetrievalService,
    private readonly promptsService: PromptsService,
    private readonly aiProvidersService: AiProvidersService,
  ) {}

  async message(payload: ChatMessageDto) {
    const conversationId = payload.conversationId ?? uuidv4();

    const { prompt, chunks } = await this.prepareRag(payload, conversationId);

    const answer = await this.aiProvidersService.generateResponse(prompt);
    this.logger.log(
      `Respuesta [${conversationId}] generada (${answer.length} chars)`,
    );

    return this.buildFinalPayload(conversationId, answer, chunks);
  }

  async streamMessage(
    payload: ChatMessageDto,
    onToken: (token: string) => void,
  ) {
    const conversationId = payload.conversationId ?? uuidv4();
    const { prompt, chunks } = await this.prepareRag(payload, conversationId);

    const answer = await this.aiProvidersService.streamResponse(
      prompt,
      onToken,
    );
    this.logger.log(
      `Respuesta stream [${conversationId}] generada (${answer.length} chars)`,
    );

    return this.buildFinalPayload(conversationId, answer, chunks);
  }

  private async prepareRag(payload: ChatMessageDto, conversationId: string) {
    this.logger.log(
      `Pregunta recibida [${conversationId}]: ${payload.question}`,
    );

    const chunks = await this.retrievalService.retrieve(payload.question);
    this.logger.log(
      `Retrieval [${conversationId}] -> ${chunks.length} chunks: ${chunks.map((c) => c.documentId).join(', ')}`,
    );

    const prompt = this.promptsService.buildRagPrompt(payload.question, chunks);
    this.logger.debug(
      `Prompt [${conversationId}] -> ${prompt.slice(0, 900)}...`,
    );

    return { prompt, chunks };
  }

  private buildFinalPayload(
    conversationId: string,
    answer: string,
    chunks: Array<{
      documentId: string;
      title: string;
      expediente: string;
      score: number;
      chunk: string;
    }>,
  ) {
    return {
      conversationId,
      answer,
      documentsUsed: chunks.map((chunk) => ({
        id: chunk.documentId,
        title: chunk.title,
        expediente: chunk.expediente,
        score: chunk.score,
      })),
      retrievalMetadata: {
        chunks,
        chunkCount: chunks.length,
        strategy: 'opensearch-fallback-local',
      },
    };
  }
}
