import { Inject, Injectable, type OnModuleDestroy } from '@nestjs/common';
import { CodesService } from '../auth/codes.service';
import { ENV } from '../config/config.module';
import type { Environment } from '../config/environment';
import { launchBot } from './bot';

@Injectable()
export class TelegramService implements OnModuleDestroy {
  private connection?: Awaited<ReturnType<typeof launchBot>>;

  constructor(
    @Inject(ENV) private readonly env: Environment,
    private readonly codes: CodesService,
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
      tunnel ? undefined : MINI_APP_URL || undefined,
      tunnel ? port : undefined,
    );
  }

  async onModuleDestroy() {
    this.connection?.closeTunnel?.();
    if (this.connection?.bot.isRunning()) await this.connection.bot.stop();
  }
}
