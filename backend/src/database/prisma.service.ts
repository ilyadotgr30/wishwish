import { Injectable } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';

@Injectable()
export class PrismaService extends PrismaClient {
  async onModuleInit() {
    await this.$connect();
    await this.clean();
  }

  async onModuleDestroy() {
    await this.$disconnect();
  }

  async clean() {
    const where = { expiresAt: { lte: new Date() } };
    await Promise.all([
      this.limit.deleteMany({ where }),
      this.challenge.deleteMany({ where }),
      this.session.deleteMany({ where }),
    ]);
  }
}
