import { createHash } from 'node:crypto';
import { HttpException, Injectable } from '@nestjs/common';
import { PrismaService } from '../database/prisma.service';

@Injectable()
export class LimitsService {
  constructor(private readonly db: PrismaService) {}

  async limitRequests(bucket: string, seconds: number, max: number) {
    const window = Math.floor(Date.now() / (seconds * 1000));
    const key = createHash('sha256').update(`${bucket}:${window}`).digest('hex');
    const expiresAt = new Date((window + 1) * seconds * 1000);
    const row = await this.db.limit.upsert({
      where: { key },
      create: { key, expiresAt },
      update: { count: { increment: 1 } },
    });
    if (row.count > max) throw new HttpException('Слишком много попыток', 429);
    if (Math.random() < 0.02) await this.db.clean();
  }
}
