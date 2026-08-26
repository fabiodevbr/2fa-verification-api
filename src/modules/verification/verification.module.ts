import { Module } from '@nestjs/common';
import { ResendVerificationCodeUseCase } from './application/use-cases/resend-verification-code.use-case';
import { SendVerificationCodeUseCase } from './application/use-cases/send-verification-code.use-case';
import { VerifyVerificationCodeUseCase } from './application/use-cases/verify-verification-code.use-case';
import { VerificationCodeRepository } from './domain/repositories/verification-code.repository';
import { CodeGeneratorService } from './domain/services/code-generator.service';
import { CodeHasherService } from './domain/services/code-hasher.service';
import { GmailMailProvider } from './infrastructure/mail/gmail-mail.provider';
import { MailProvider } from './infrastructure/mail/mail.provider';
import { DynamoVerificationCodeRepository } from './infrastructure/persistence/dynamo-verification-code.repository';
import { BcryptCodeHasherService } from './infrastructure/security/bcrypt-code-hasher.service';
import { RandomCodeGeneratorService } from './infrastructure/security/random-code-generator.service';
import { VerificationController } from './presentation/http/controllers/verification.controller';

@Module({
  controllers: [VerificationController],
  providers: [
    SendVerificationCodeUseCase,
    ResendVerificationCodeUseCase,
    VerifyVerificationCodeUseCase,
    {
      provide: VerificationCodeRepository,
      useClass: DynamoVerificationCodeRepository,
    },
    {
      provide: CodeGeneratorService,
      useClass: RandomCodeGeneratorService,
    },
    {
      provide: CodeHasherService,
      useClass: BcryptCodeHasherService,
    },
    {
      provide: MailProvider,
      useClass: GmailMailProvider,
    },
  ],
})
export class VerificationModule {}
