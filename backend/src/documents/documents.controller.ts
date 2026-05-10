import { Controller, Get, Param, Post, Res, UseGuards } from '@nestjs/common';
import { DocumentsService } from './documents.service';
import { FakeAuthGuard } from '../common/fake-auth.guard';
import type { Response } from 'express';

@Controller('documents')
export class DocumentsController {
  constructor(private readonly documentsService: DocumentsService) {}

  @Get()
  @UseGuards(FakeAuthGuard)
  getDocuments() {
    return this.documentsService.list();
  }

  @Get(':id')
  @UseGuards(FakeAuthGuard)
  getDocument(@Param('id') id: string) {
    return this.documentsService.findById(id);
  }

  @Get(':id/file')
  getDocumentFile(@Param('id') id: string, @Res() res: Response) {
    const filePath = this.documentsService.resolvePdfPath(id);
    return res.sendFile(filePath);
  }

  @Post('index')
  @UseGuards(FakeAuthGuard)
  indexDocuments() {
    return this.documentsService.reindex();
  }
}
