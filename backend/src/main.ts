import 'reflect-metadata';
import { resolve } from 'node:path';
import { NestFactory } from '@nestjs/core';
import type { NestExpressApplication } from '@nestjs/platform-express';
import compression from 'compression';
import { AppModule } from './app.module';
import { ENV } from './config/config.module';
import type { Environment } from './config/environment';
import { TelegramService } from './telegram/telegram.service';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);
  const { PORT, HOST } = app.get<Environment>(ENV);
  app.useBodyParser('json', { limit: '512kb' });
  app.use('/assets', compression());
  app.useStaticAssets(resolve(__dirname, '../../frontend/dist'));
  await app.listen(PORT, HOST);
  console.log(`wishwish: http://localhost:${PORT}`);
  app.enableShutdownHooks();
  await app.get(TelegramService).start(PORT);
}

bootstrap().catch(() => {
  console.error(
    'Не удалось запустить wishwish. Проверь PostgreSQL, порт, BOT_TOKEN, MINI_APP_URL (HTTPS) и доступ к Telegram.',
  );
  process.exit(1);
});
