import {
  Injectable,
  InternalServerErrorException,
  Logger,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  BedrockRuntimeClient,
  InvokeModelCommand,
  InvokeModelWithResponseStreamCommand,
} from '@aws-sdk/client-bedrock-runtime';

@Injectable()
export class AiProvidersService {
  private readonly logger = new Logger(AiProvidersService.name);
  private readonly bedrock?: BedrockRuntimeClient;
  private readonly useBedrock: boolean;
  private readonly modelId: string;

  constructor(private readonly configService: ConfigService) {
    this.useBedrock = this.configService.get<string>('USE_BEDROCK') === 'true';
    this.modelId =
      this.configService.get<string>('BEDROCK_MODEL_ID') ??
      'anthropic.claude-3-haiku-20240307-v1:0';

    if (this.useBedrock) {
      this.bedrock = new BedrockRuntimeClient({
        region: this.configService.get<string>('AWS_REGION') ?? 'eu-west-1',
      });
    }
  }

  async generateResponse(prompt: string): Promise<string> {
    if (!this.useBedrock || !this.bedrock) {
      return this.fallbackResponse(prompt);
    }

    try {
      const payload = {
        anthropic_version: 'bedrock-2023-05-31',
        max_tokens: 700,
        temperature: 0.2,
        messages: [
          {
            role: 'user',
            content: prompt,
          },
        ],
      };

      const command = new InvokeModelCommand({
        modelId: this.modelId,
        body: JSON.stringify(payload),
        contentType: 'application/json',
        accept: 'application/json',
      });

      const response = await this.bedrock.send(command);
      const raw = new TextDecoder().decode(response.body);
      const parsed = JSON.parse(raw) as {
        content?: Array<{ text?: string }>;
      };

      const text = parsed.content?.[0]?.text;
      if (!text) {
        throw new InternalServerErrorException(
          'Bedrock no devolvio texto en la respuesta.',
        );
      }

      return text;
    } catch (error) {
      this.logger.error(`Error llamando Bedrock: ${String(error)}`);
      throw new InternalServerErrorException(
        'Fallo invocando Bedrock. Revisa model access, use case de Anthropic y credenciales AWS.',
      );
    }
  }

  async streamResponse(
    prompt: string,
    onToken: (token: string) => void,
  ): Promise<string> {
    if (!this.useBedrock || !this.bedrock) {
      const fallback = this.fallbackResponse(prompt);
      for (const token of fallback.split(/(\s+)/).filter(Boolean)) {
        onToken(token);
      }
      return fallback;
    }

    try {
      const payload = {
        anthropic_version: 'bedrock-2023-05-31',
        max_tokens: 700,
        temperature: 0.2,
        messages: [
          {
            role: 'user',
            content: prompt,
          },
        ],
      };

      const command = new InvokeModelWithResponseStreamCommand({
        modelId: this.modelId,
        body: JSON.stringify(payload),
        contentType: 'application/json',
        accept: 'application/json',
      });

      const response = await this.bedrock.send(command);
      const stream = response.body as
        | AsyncIterable<{ chunk?: { bytes?: Uint8Array } }>
        | undefined;

      if (!stream) {
        throw new InternalServerErrorException(
          'Bedrock no devolvio stream en la respuesta.',
        );
      }

      let fullText = '';
      const decoder = new TextDecoder();

      for await (const event of stream) {
        const bytes = event.chunk?.bytes;
        if (!bytes) {
          continue;
        }

        const parsed = JSON.parse(decoder.decode(bytes)) as {
          type?: string;
          delta?: { type?: string; text?: string };
        };

        if (
          parsed.type === 'content_block_delta' &&
          parsed.delta?.type === 'text_delta' &&
          parsed.delta.text
        ) {
          fullText += parsed.delta.text;
          onToken(parsed.delta.text);
        }
      }

      if (!fullText) {
        throw new InternalServerErrorException(
          'Bedrock stream no devolvio texto.',
        );
      }

      return fullText;
    } catch (error) {
      this.logger.error(`Error streaming Bedrock: ${String(error)}`);
      throw new InternalServerErrorException(
        'Fallo invocando Bedrock en streaming. Revisa model access, use case de Anthropic y credenciales AWS.',
      );
    }
  }

  private fallbackResponse(prompt: string): string {
    const tail = prompt.slice(-1200);
    return [
      'Respuesta generada en modo demo local (Bedrock desactivado o no disponible).',
      'Se ha utilizado el contexto recuperado para construir esta salida.',
      '',
      'Resumen:',
      tail,
    ].join('\n');
  }
}
