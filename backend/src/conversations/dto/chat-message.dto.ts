import { IsOptional, IsString, MinLength } from 'class-validator';

export class ChatMessageDto {
  @IsString()
  @MinLength(3)
  question!: string;

  @IsOptional()
  @IsString()
  conversationId?: string;
}
