import { Body, Controller, Post, Req, Res } from '@nestjs/common';
import type { Request, Response } from 'express';
import { cookie, parse, token } from '../common/http';
import { sessionSeconds } from '../sessions/sessions.service';
import type { Identity } from '../users/identity';
import { AuthService } from './auth.service';
import { emailRequest, telegramRequest, verifyRequest } from './schemas';

@Controller('api')
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  private async login(identity: Identity, req: Request, res: Response) {
    const native = req.get('X-Wishwish-Client') === 'native';
    const session = await this.auth.login(identity, native ? undefined : token(req));
    if (native) return session;
    res.cookie('wish_session', session.token, { ...cookie(req), maxAge: sessionSeconds * 1000 });
    return session.user;
  }

  @Post(['auth/telegram', 'me'])
  mini(@Body() body: unknown, @Req() req: Request, @Res({ passthrough: true }) res: Response) {
    const { initData } = parse(telegramRequest, body);
    return this.login(this.auth.telegramIdentity(initData), req, res);
  }

  @Post('auth/email')
  email(@Body() body: unknown, @Req() req: Request) {
    const { email, link } = parse(emailRequest, body);
    return this.auth.sendEmail(email, link, token(req), req.ip ?? 'unknown');
  }

  @Post('auth/verify')
  async verify(
    @Body() body: unknown,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    const result = await this.auth.verify(
      parse(verifyRequest, body),
      token(req),
      req.ip ?? 'unknown',
    );
    return result.linked ? result.user : this.login(result.identity, req, res);
  }

  @Post('auth/logout')
  async logout(@Req() req: Request, @Res({ passthrough: true }) res: Response) {
    await this.auth.logout(token(req));
    res.clearCookie('wish_session', cookie(req));
    return { ok: true };
  }
}
