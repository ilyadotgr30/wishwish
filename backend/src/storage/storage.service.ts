import { randomUUID } from 'node:crypto';
import {
  DeleteObjectCommand,
  GetObjectCommand,
  PutObjectCommand,
  S3Client,
} from '@aws-sdk/client-s3';
import {
  Inject,
  Injectable,
  Logger,
  type OnModuleDestroy,
  type OnModuleInit,
  ServiceUnavailableException,
} from '@nestjs/common';
import { encodeImage } from '../common/image';
import { ENV } from '../config/config.module';
import type { Environment } from '../config/environment';
import { PrismaService } from '../database/prisma.service';

@Injectable()
export class StorageService implements OnModuleInit, OnModuleDestroy {
  private readonly client: S3Client;
  private readonly log = new Logger(StorageService.name);
  private timer?: NodeJS.Timeout;
  private cleaning = false;
  constructor(
    private db: PrismaService,
    @Inject(ENV) private env: Environment,
  ) {
    this.client = new S3Client({
      endpoint: env.S3_ENDPOINT,
      region: env.S3_REGION,
      forcePathStyle: true,
      credentials: { accessKeyId: env.S3_ACCESS_KEY, secretAccessKey: env.S3_SECRET_KEY },
      maxAttempts: 2,
      requestChecksumCalculation: 'WHEN_REQUIRED',
    });
  }
  async onModuleInit() {
    await this.migrate();
    this.timer = setInterval(() => void this.cleanup(), 10000);
    this.timer.unref();
  }
  onModuleDestroy() {
    clearInterval(this.timer);
    this.client.destroy();
  }
  async store(data?: string | null) {
    if (typeof data !== 'string') return data;
    return this.upload(await encodeImage(data));
  }
  private async upload(bytes: Uint8Array) {
    const key = `media/${randomUUID()}.webp`;
    // The database trigger cancels cleanup when the owning row commits.
    await this.db.objectCleanup.create({ data: { key, due: new Date(Date.now() + 3600000) } });
    try {
      await this.client.send(
        new PutObjectCommand({
          Bucket: this.env.S3_BUCKET,
          Key: key,
          Body: bytes,
          ContentType: 'image/webp',
        }),
      );
      return key;
    } catch {
      throw new ServiceUnavailableException('Storage unavailable');
    }
  }
  async read(key: string | null) {
    if (!key) return null;
    try {
      const result = await this.client.send(
        new GetObjectCommand({ Bucket: this.env.S3_BUCKET, Key: key }),
      );
      const bytes = await result.Body?.transformToByteArray();
      return bytes ? `data:image/webp;base64,${Buffer.from(bytes).toString('base64')}` : null;
    } catch {
      this.log.warn('Photo unavailable');
      return null;
    }
  }
  async cleanup() {
    if (this.cleaning) return;
    this.cleaning = true;
    try {
      const rows = await this.db.objectCleanup.findMany({
        where: { due: { lte: new Date() } },
        orderBy: { due: 'asc' },
        take: 40,
      });
      for (const { key } of rows) {
        try {
          await this.client.send(new DeleteObjectCommand({ Bucket: this.env.S3_BUCKET, Key: key }));
          await this.db.objectCleanup.deleteMany({ where: { key } });
        } catch {
          await this.db.objectCleanup.updateMany({
            where: { key },
            data: { due: new Date(Date.now() + 60000) },
          });
          this.log.warn('Retrying photo cleanup later');
        }
      }
    } catch {
      this.log.warn('Photo cleanup deferred');
    } finally {
      this.cleaning = false;
    }
  }
  private async migrate() {
    // Only discard the previous bytes after verifying the private object.
    const transfer = async (bytes: Uint8Array) => {
      const key = await this.upload(bytes);
      if (
        (await this.read(key)) !== `data:image/webp;base64,${Buffer.from(bytes).toString('base64')}`
      )
        throw new Error('Photo verification failed');
      return key;
    };
    for (;;) {
      const row = await this.db.user.findFirst({
        where: { avatar: { not: null } },
        select: { id: true, avatar: true },
      });
      if (!row?.avatar) break;
      await this.db.user.updateMany({
        where: { id: row.id, avatar: row.avatar },
        data: { objectKey: await transfer(row.avatar), avatar: null },
      });
    }
    for (;;) {
      const row = await this.db.wishlist.findFirst({
        where: { photo: { not: null } },
        select: { id: true, photo: true },
      });
      if (!row?.photo) break;
      await this.db.wishlist.updateMany({
        where: { id: row.id, photo: row.photo },
        data: { objectKey: await transfer(row.photo), photo: null },
      });
    }
    for (;;) {
      const row = await this.db.wish.findFirst({
        where: { photo: { not: null } },
        select: { id: true, photo: true },
      });
      if (!row?.photo) break;
      await this.db.wish.updateMany({
        where: { id: row.id, photo: row.photo },
        data: { objectKey: await transfer(row.photo), photo: null },
      });
    }
  }
}
