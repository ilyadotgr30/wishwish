import { Module } from '@nestjs/common';
import { DatabaseModule } from '../database/database.module';
import { SessionsModule } from '../sessions/sessions.module';
import { SocialModule } from '../social/social.module';
import { WishlistsController } from './wishlists.controller';
import { WishlistsService } from './wishlists.service';
@Module({
  imports: [SocialModule, DatabaseModule, SessionsModule],
  controllers: [WishlistsController],
  providers: [WishlistsService],
})
export class WishlistsModule {}
