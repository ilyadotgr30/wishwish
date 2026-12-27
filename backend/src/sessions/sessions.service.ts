import { createHash, randomBytes } from 'node:crypto';
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PrismaService } from '../database/prisma.service';
import type { Identity } from '../users/identity';

export const sessionSeconds = 30 * 86400;
const hash = (value: string) => createHash('sha256').update(value).digest('hex');

@Injectable()
export class SessionsService {
  constructor(private readonly db: PrismaService) {}

  async current(token: string | undefined) {
    if (!token) throw new UnauthorizedException();
    const row = await this.db.session.findUnique({
      where: { digest: hash(token) },
      include: { user: true },
    });
    if (!row || row.expiresAt <= new Date()) throw new UnauthorizedException();
    return row.user;
  }

  async logout(token: string | undefined) {
    if (token) await this.db.session.deleteMany({ where: { digest: hash(token) } });
  }

  async login(identity: Identity, previous?: string) {
    const token = randomBytes(32).toString('base64url');
    const user = await this.db.$transaction(async (tx) => {
      const account =
        'email' in identity
          ? await tx.user.upsert({
              where: { email: identity.email },
              create: identity,
              update: { email: identity.email },
            })
          : await tx.user.upsert({
              where: { telegramId: identity.telegramId },
              create: identity,
              update: identity,
            });
      if (previous) await tx.session.deleteMany({ where: { digest: hash(previous) } });
      await tx.session.create({
        data: {
          digest: hash(token),
          userId: account.id,
          expiresAt: new Date(Date.now() + sessionSeconds * 1000),
        },
      });
      return account;
    });
    return { token, user };
  }
}
