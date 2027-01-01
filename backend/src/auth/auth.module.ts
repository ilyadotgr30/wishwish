import { Module } from '@nestjs/common';
import { DatabaseModule } from '../database/database.module';
import { SessionsModule } from '../sessions/sessions.module';
import { UsersModule } from '../users/users.module';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { CodesService } from './codes.service';
import { LimitsService } from './limits.service';

@Module({
  imports: [DatabaseModule, SessionsModule, UsersModule],
  controllers: [AuthController],
  providers: [AuthService, CodesService, LimitsService],
  exports: [CodesService, LimitsService],
})
export class AuthModule {}
