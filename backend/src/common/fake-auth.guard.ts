import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';

@Injectable()
export class FakeAuthGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<{
      headers: Record<string, string | undefined>;
      query?: Record<string, string | undefined>;
    }>();
    const token = request.headers['x-demo-token'] ?? request.query?.demoToken;

    if (!token || token.trim().length === 0) {
      throw new UnauthorizedException(
        'Token de demo requerido en x-demo-token o demoToken',
      );
    }

    return true;
  }
}
