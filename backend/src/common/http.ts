import { BadRequestException, type ExecutionContext, ForbiddenException } from '@nestjs/common';
import type { Request, Response } from 'express';
import type { z } from 'zod';

export function parse<T>(schema: z.ZodType<T>, body: unknown) {
  const result = schema.safeParse(body);
  if (!result.success) throw new BadRequestException();
  return result.data;
}

export function token(req: Request) {
  return (
    req.headers.authorization?.match(/^Bearer ([\w-]{43})$/)?.[1] ??
    req.headers.cookie?.match(/(?:^|;\s*)wish_session=([\w-]{43})(?:;|$)/)?.[1]
  );
}

export function cookie(req: Request) {
  const local = ['127.0.0.1', 'localhost', '[::1]'].includes(req.hostname);
  return { httpOnly: true, secure: !local, sameSite: 'lax' as const, path: '/api' };
}

export class ApiGuard {
  canActivate(ctx: ExecutionContext) {
    const http = ctx.switchToHttp();
    http.getResponse<Response>().set('Cache-Control', 'no-store');
    const req = http.getRequest<Request>();
    // Same-origin browser requests only. No CORS preflight is allowed.
    if (req.method !== 'GET' && (!req.is('application/json') || req.get('X-Wishwish') !== '1')) {
      throw new ForbiddenException();
    }
    return true;
  }
}
