import { Inject, Injectable, ServiceUnavailableException } from '@nestjs/common';
import type { EmailDelivery, NativeSession, VerifyRequest } from '@wishwish/contracts';
import { ENV } from '../config/config.module';
import type { Environment } from '../config/environment';
import { SessionsService } from '../sessions/sessions.service';
import type { Identity } from '../users/identity';
import { UsersService } from '../users/users.service';
import { CodesService } from './codes.service';
import { LimitsService } from './limits.service';
import { telegramProfile } from './telegram-profile';

@Injectable()
export class AuthService {
  constructor(
    private readonly sessions: SessionsService,
    private readonly users: UsersService,
    private readonly codes: CodesService,
    private readonly limits: LimitsService,
    @Inject(ENV) private readonly env: Environment,
  ) {}

  async login(identity: Identity, previous?: string): Promise<NativeSession> {
    const { user, token } = await this.sessions.login(identity, previous);
    return { token, user: await this.users.profile(user) };
  }

  telegramIdentity(initData: string): Identity {
    if (!this.env.BOT_TOKEN) throw new ServiceUnavailableException();
    const tg = telegramProfile(initData, this.env.BOT_TOKEN);
    return {
      telegramId: String(tg.id),
      telegramName: tg.name,
      username: tg.username ?? null,
      photoUrl: tg.photoUrl ?? null,
    };
  }

  async sendEmail(
    email: string,
    link: boolean,
    token: string | undefined,
    ip: string,
  ): Promise<EmailDelivery> {
    const owner = link ? (await this.sessions.current(token)).id : undefined;
    await this.limits.limitRequests(`mail-ip:${ip}`, 3600, 30);
    await this.codes.sendEmail(email, owner);
    return { sent: true, preview: this.env.SMTP_URL === 'smtp://127.0.0.1:1025' };
  }

  async verify(data: VerifyRequest, token: string | undefined, ip: string) {
    const owner = data.link ? await this.sessions.current(token) : undefined;
    await this.limits.limitRequests(`verify:${ip}`, 60, 30);
    const identity = await this.codes.consume(data.code, data.email, owner?.id);
    if (owner) return { linked: true as const, user: await this.users.link(owner, identity) };
    return { linked: false as const, identity };
  }

  logout(token?: string) {
    return this.sessions.logout(token);
  }
}
