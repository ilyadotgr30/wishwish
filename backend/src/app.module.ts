import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { AuthModule } from './auth/auth.module';
import { ApiGuard } from './common/http';
import { ConfigModule } from './config/config.module';
import { StorageModule } from './storage/storage.module';
import { TelegramModule } from './telegram/telegram.module';
import { UsersModule } from './users/users.module';

import { WishlistsModule } from './wishlists/wishlists.module';
@Module({
  imports: [ConfigModule, StorageModule, AuthModule, UsersModule, WishlistsModule, TelegramModule],
  providers: [{ provide: APP_GUARD, useClass: ApiGuard }],
})
export class AppModule {}
