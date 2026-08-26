import { Module } from '@nestjs/common';
import { HealthModule } from './health/health.module';
import { VerificationModule } from './modules/verification/verification.module';

@Module({
  imports: [HealthModule, VerificationModule],
})
export class AppModule {}
