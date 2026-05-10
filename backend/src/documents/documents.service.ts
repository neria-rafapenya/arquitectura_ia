import { Injectable, NotFoundException } from '@nestjs/common';
import { FAKE_DOCUMENTS, FakeDocument } from './fake-documents.data';
import { existsSync } from 'node:fs';
import { join } from 'node:path';

@Injectable()
export class DocumentsService {
  private readonly documents: FakeDocument[] = [...FAKE_DOCUMENTS];

  list(): FakeDocument[] {
    return this.documents;
  }

  findById(id: string): FakeDocument {
    const doc = this.documents.find((item) => item.id === id);
    if (!doc) {
      throw new NotFoundException(`Documento ${id} no encontrado`);
    }
    return doc;
  }

  byExpediente(expediente: string): FakeDocument[] {
    return this.documents.filter((item) => item.expediente === expediente);
  }

  reindex(): { indexed: number; timestamp: string } {
    return {
      indexed: this.documents.length,
      timestamp: new Date().toISOString(),
    };
  }

  resolvePdfPath(id: string): string {
    const doc = this.findById(id);
    const filePath = join(
      process.cwd(),
      '..',
      'data',
      'fake-pdfs',
      doc.fileName,
    );
    if (!existsSync(filePath)) {
      throw new NotFoundException(`PDF no encontrado para ${id}`);
    }
    return filePath;
  }
}
