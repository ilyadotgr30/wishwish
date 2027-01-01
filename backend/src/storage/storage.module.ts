import { Global, Module } from '@nestjs/common';
import { DatabaseModule } from '../database/database.module';
import { StorageService } from './storage.service';
@Global()
@Module({ imports: [DatabaseModule], providers: [StorageService], exports: [StorageService] })
export class StorageModule {}
