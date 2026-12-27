import { Global, Module } from '@nestjs/common';
import { loadEnvironment } from './environment';

export const ENV = Symbol('ENV');

@Global()
@Module({
  providers: [{ provide: ENV, useFactory: loadEnvironment }],
  exports: [ENV],
})
export class ConfigModule {}
