import { Injectable } from '@nestjs/common';

type PromptChunk = {
  documentId: string;
  title: string;
  expediente: string;
  chunk: string;
};

@Injectable()
export class PromptsService {
  buildRagPrompt(question: string, chunks: PromptChunk[]): string {
    const context = chunks
      .map(
        (chunk, idx) =>
          `[${idx + 1}] DocId=${chunk.documentId} | Expediente=${chunk.expediente} | Titulo=${chunk.title}\n${chunk.chunk}`,
      )
      .join('\n\n');

    return [
      'Eres un asistente corporativo de expedientes.',
      'Responde unicamente con la informacion del contexto.',
      'Si no hay datos suficientes, indica claramente: "No hay informacion suficiente en los documentos recuperados."',
      'Incluye una seccion final llamada "Referencias" con los DocId usados.',
      '',
      'Contexto recuperado:',
      context || 'Sin contexto recuperado.',
      '',
      `Pregunta del usuario: ${question}`,
    ].join('\n');
  }
}
