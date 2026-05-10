import { Injectable, NestMiddleware } from '@nestjs/common';
import type { NextFunction, Request, Response } from 'express';
import { appendFileSync, existsSync, mkdirSync } from 'node:fs';
import { hostname } from 'node:os';
import { join, resolve } from 'node:path';

type TokenValue = string | string[] | undefined;

@Injectable()
export class AccessLogMiddleware implements NestMiddleware {
  private readonly backendRoot = resolve(__dirname, '..', '..');
  private readonly logDir = join(this.backendRoot, 'logs');
  private readonly logFile = join(this.logDir, 'access-log.txt');
  private readonly serverNode = hostname();

  constructor() {
    if (!existsSync(this.logDir)) {
      mkdirSync(this.logDir, { recursive: true });
    }

    appendFileSync(this.logFile, '', { encoding: 'utf-8' });
  }

  use(req: Request, res: Response, next: NextFunction): void {
    const startTime = Date.now();

    res.on('finish', () => {
      const timestamp = new Date().toISOString();
      const token = this.getToken(
        req.headers['x-demo-token'],
        req.query.demoToken as TokenValue,
      );
      const userName = this.extractUserName(token);
      const forwardedFor = req.headers['x-forwarded-for'];
      const realIp = Array.isArray(forwardedFor)
        ? forwardedFor[0]
        : forwardedFor?.split(',')[0]?.trim();
      const ip = realIp || req.ip || req.socket.remoteAddress || 'unknown';
      const requestNode = req.hostname || req.headers.host || 'unknown';
      const durationMs = Date.now() - startTime;

      const logEntry = [
        `timestamp=${timestamp}`,
        `name=${userName}`,
        `token=${token || 'anonymous'}`,
        `ip=${ip}`,
        `node=${this.serverNode}`,
        `requestNode=${requestNode}`,
        `method=${req.method}`,
        `path=${req.originalUrl}`,
        `status=${res.statusCode}`,
        `durationMs=${durationMs}`,
        `userAgent=${req.headers['user-agent'] || 'unknown'}`,
      ].join(' | ');

      this.writeLog(logEntry + '\n');
    });

    next();
  }

  private writeLog(entry: string): void {
    if (!existsSync(this.logDir)) {
      mkdirSync(this.logDir, { recursive: true });
    }

    appendFileSync(this.logFile, entry, { encoding: 'utf-8' });
  }

  private getToken(headerToken: TokenValue, queryToken: TokenValue): string {
    const fromHeader = Array.isArray(headerToken)
      ? headerToken[0]
      : headerToken;
    const fromQuery = Array.isArray(queryToken) ? queryToken[0] : queryToken;

    return (fromHeader || fromQuery || '').trim();
  }

  private extractUserName(token: string): string {
    if (!token) {
      return 'anonymous';
    }

    if (token.startsWith('token-')) {
      return token.slice('token-'.length).trim() || 'anonymous';
    }

    return token;
  }
}
