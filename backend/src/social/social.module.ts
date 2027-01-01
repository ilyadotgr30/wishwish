import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { DatabaseModule } from '../database/database.module';
import { SessionsModule } from '../sessions/sessions.module';
import { TelegramModule } from '../telegram/telegram.module';
import { SocialController } from './social.controller';
import { SocialService } from './social.service';
@Module({
  imports: [AuthModule, DatabaseModule, SessionsModule, TelegramModule],
  controllers: [SocialController],
  providers: [SocialService],
  exports: [SocialService],
})
export class SocialModule {}
