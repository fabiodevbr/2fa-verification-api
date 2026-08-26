import { Inject, Injectable } from '@nestjs/common';
import { VerificationCode } from '../../domain/entities/verification-code.entity';
import { CodeGeneratorService } from '../../domain/services/code-generator.service';
import { CodeHasherService } from '../../domain/services/code-hasher.service';
import { VerificationCodeRepository } from '../../domain/repositories/verification-code.repository';
import { MailProvider } from '../../infrastructure/mail/mail.provider';
import { SendVerificationCodeDto } from '../dto/send-verification-code.dto';

@Injectable()
export class SendVerificationCodeUseCase {
  private readonly ttlInSeconds = 5 * 60;

  constructor(
    @Inject(CodeGeneratorService)
    private readonly codeGenerator: CodeGeneratorService,
    @Inject(CodeHasherService)
    private readonly codeHasher: CodeHasherService,
    @Inject(VerificationCodeRepository)
    private readonly verificationCodeRepository: VerificationCodeRepository,
    @Inject(MailProvider)
    private readonly mailProvider: MailProvider,
  ) {}

  async execute(dto: SendVerificationCodeDto): Promise<{ expiresAt: Date }> {
    const code = this.codeGenerator.generate();
    const codeHash = await this.codeHasher.hash(code);
    const verificationCode = VerificationCode.create({
      email: dto.email,
      purpose: dto.purpose,
      codeHash,
      ttlInSeconds: this.ttlInSeconds,
    });

    await this.verificationCodeRepository.save(verificationCode);
    await this.mailProvider.sendVerificationCode({
      to: dto.email,
      code,
      purpose: dto.purpose,
    });

    return {
      expiresAt: verificationCode.expiresAt,
    };
  }
}
