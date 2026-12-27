import { createHmac, randomInt } from 'node:crypto';
import {
  Inject,
  Injectable,
  ServiceUnavailableException,
  UnauthorizedException,
} from '@nestjs/common';
import { createTransport } from 'nodemailer';
import { ENV } from '../config/config.module';
import type { Environment } from '../config/environment';
import { PrismaService } from '../database/prisma.service';
import type { Identity, TelegramIdentity } from '../users/identity';
import { LimitsService } from './limits.service';

const CODE_TTL_MS = 10 * 60 * 1000;

@Injectable()
export class CodesService {
  constructor(
    @Inject(ENV) private readonly env: Environment,
    private readonly db: PrismaService,
    private readonly limits: LimitsService,
  ) {}

  private digest(value: string) {
    const secret = this.env.OTP_SECRET;
    return createHmac('sha256', secret).update(value).digest('hex');
  }

  private async issue(key: string, digest: string, payload: Identity) {
    const data = { digest, payload, expiresAt: new Date(Date.now() + CODE_TTL_MS), attempts: 0 };
    await this.db.challenge.upsert({ where: { key }, create: { key, ...data }, update: data });
  }

  async sendEmail(email: string, owner?: string) {
    const { SMTP_URL, MAIL_FROM } = this.env;
    if (!SMTP_URL || !MAIL_FROM) throw new ServiceUnavailableException();
    const key = this.digest(`email:${email}:${owner ?? 'login'}`);
    await this.limits.limitRequests(`send:${email}`, 60, 1);
    await this.limits.limitRequests(`mail:${email}`, 3600, 6);
    const code = String(randomInt(1000000)).padStart(6, '0');
    const digest = this.digest(`${key}:${code}`);
    await this.issue(key, digest, { email });
    try {
      const transport = createTransport(SMTP_URL);
      const action = owner ? 'подключения почты' : 'входа';
      await transport.sendMail({
        from: MAIL_FROM,
        to: email,
        subject: `Код для ${action} в wishwish`,
        text:
          'Код для ' +
          action +
          ': ' +
          code +
          '\nДействует 10 минут. Никому его не сообщай. Если ты не запрашивал код, проигнорируй письмо.',
      });
    } catch {
      await this.db.challenge.deleteMany({ where: { digest } });
      throw new ServiceUnavailableException();
    }
  }

  async telegram(identity: TelegramIdentity, linking: boolean) {
    await this.limits.limitRequests(`bot:${identity.telegramId}`, 60, 5);
    const code = String(randomInt(1e12)).padStart(12, '0');
    const key = this.digest(`bot:${identity.telegramId}`);
    await this.issue(key, this.digest(`tg:${linking}:${code}`), identity);
    return code;
  }

  async consume(code: string, email?: string, owner?: string): Promise<Identity> {
    const key = email ? this.digest(`email:${email}:${owner ?? 'login'}`) : undefined;
    const digest = this.digest(key ? `${key}:${code}` : `tg:${Boolean(owner)}:${code}`);
    const valid = { expiresAt: { gt: new Date() }, attempts: { lt: 5 } };
    // Only the request that deleted the row may use this identity.
    const row = await this.db.challenge.findUnique({ where: { digest } });
    if (row && (await this.db.challenge.deleteMany({ where: { digest, ...valid } })).count === 1) {
      return row.payload as Identity;
    }
    if (key)
      await this.db.challenge.updateMany({
        where: { key, ...valid },
        data: { attempts: { increment: 1 } },
      });
    throw new UnauthorizedException();
  }
}
