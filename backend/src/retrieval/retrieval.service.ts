import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Client } from '@opensearch-project/opensearch';
import { DocumentsService } from '../documents/documents.service';

type RetrievalChunk = {
  documentId: string;
  title: string;
  expediente: string;
  score: number;
  chunk: string;
};

@Injectable()
export class RetrievalService {
  private readonly logger = new Logger(RetrievalService.name);
  private readonly indexName: string;
  private readonly osClient?: Client;

  constructor(
    private readonly configService: ConfigService,
    private readonly documentsService: DocumentsService,
  ) {
    this.indexName =
      this.configService.get<string>('OPENSEARCH_INDEX') ?? 'documents-index';
    const node = this.configService.get<string>('OPENSEARCH_NODE');
    if (node) {
      this.osClient = new Client({ node });
    }
  }

  async retrieve(question: string): Promise<RetrievalChunk[]> {
    const fromOpenSearch = await this.tryOpenSearch(question);
    if (fromOpenSearch.length > 0) {
      return fromOpenSearch;
    }

    return this.localRetrieve(question);
  }

  private async tryOpenSearch(question: string): Promise<RetrievalChunk[]> {
    if (!this.osClient) {
      return [];
    }

    try {
      const result = await this.osClient.search({
        index: this.indexName,
        body: {
          size: 4,
          query: {
            multi_match: {
              query: question,
              fields: ['title^2', 'content', 'expediente^3'],
            },
          },
        },
      });

      const hits =
        (
          result as {
            body?: {
              hits?: {
                hits?: Array<{
                  _source?: {
                    id: string;
                    title: string;
                    expediente: string;
                    content: string;
                  };
                  _score?: number;
                }>;
              };
            };
          }
        ).body?.hits?.hits ?? [];
      return hits
        .filter((hit) => !!hit._source)
        .map((hit) => ({
          documentId: hit._source!.id,
          title: hit._source!.title,
          expediente: hit._source!.expediente,
          score: hit._score ?? 0,
          chunk: hit._source!.content,
        }));
    } catch (error) {
      this.logger.warn(
        `OpenSearch no disponible, fallback local: ${String(error)}`,
      );
      return [];
    }
  }

  private localRetrieve(question: string): RetrievalChunk[] {
    const normalizedQuestion = question.toLowerCase();
    const words = normalizedQuestion
      .split(/\s+/)
      .map((word) => word.replace(/[^a-z0-9-]/gi, ''))
      .filter((word) => word.length > 2);

    const scored = this.documentsService.list().map((doc) => {
      let score = 0;
      const corpus =
        `${doc.title} ${doc.content} ${doc.expediente}`.toLowerCase();

      for (const word of words) {
        if (corpus.includes(word)) {
          score += 1;
        }
      }

      if (normalizedQuestion.includes(doc.expediente.toLowerCase())) {
        score += 3;
      }

      return {
        documentId: doc.id,
        title: doc.title,
        expediente: doc.expediente,
        score,
        chunk: doc.content,
      };
    });

    return scored
      .filter((item) => item.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 4);
  }
}
