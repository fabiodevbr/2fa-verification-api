import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { HealthModule } from './health/health.module';
import { VerificationModule } from './modules/verification/verification.module';
import { envConfig } from './shared/config/env.config';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [envConfig],
    }),
    HealthModule,
    VerificationModule,
  ],
})
export class AppModule {}
