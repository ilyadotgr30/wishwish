import { Inject, Injectable, type OnModuleDestroy } from '@nestjs/common';
import { CodesService } from '../auth/codes.service';
import { ENV } from '../config/config.module';
import type { Environment } from '../config/environment';
import { PrismaService } from '../database/prisma.service';
import { launchBot } from './bot';

@Injectable()
export class TelegramService implements OnModuleDestroy {
  private connection?: Awaited<ReturnType<typeof launchBot>>;

  constructor(
    @Inject(ENV) private readonly env: Environment,
    private readonly codes: CodesService,
    private readonly db: PrismaService,
  ) {}

  async start(port: number) {
    const { BOT_TOKEN, MINI_APP_URL, LOCAL_BOT, WISH_DEV_TUNNEL } = this.env;
    const tunnel = WISH_DEV_TUNNEL === '1';
    if (!BOT_TOKEN || (!tunnel && !MINI_APP_URL && LOCAL_BOT !== 'true')) {
      console.log('Бот выключен. Для запуска заполни BOT_TOKEN и MINI_APP_URL в .env.');
      return;
    }
    this.connection = await launchBot(
      BOT_TOKEN,
      this.codes,
      async (telegramId) =>
        !!(await this.db.wishlist.findFirst({
          where: { owner: { telegramId } },
          select: { id: true },
        })),
      tunnel ? undefined : MINI_APP_URL || undefined,
      tunnel ? port : undefined,
    );
  }

  async notify(id: string, text: string) {
    const url = this.env.MINI_APP_URL ? new URL(this.env.MINI_APP_URL) : null;
    url?.searchParams.set('tab', 'friends');
    try {
      await this.connection?.bot.api.sendMessage(id, text, {
        link_preview_options: { is_disabled: true },
        reply_markup: url
          ? { inline_keyboard: [[{ text: 'Друзья', web_app: { url: url.href } }]] }
          : undefined,
      });
    } catch {
      console.warn('Telegram notification unavailable. In-app notice retained.');
    }
  }

  async onModuleDestroy() {
    this.connection?.closeTunnel?.();
    if (this.connection?.bot.isRunning()) await this.connection.bot.stop();
  }
}
