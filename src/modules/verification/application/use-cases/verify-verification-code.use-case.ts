import { Inject, Injectable, UnauthorizedException } from '@nestjs/common';
import { VerificationStatus } from '../../domain/enums/verification-status.enum';
import { VerificationCodeRepository } from '../../domain/repositories/verification-code.repository';
import { CodeHasherService } from '../../domain/services/code-hasher.service';
import { VerifyVerificationCodeDto } from '../dto/verify-verification-code.dto';

@Injectable()
export class VerifyVerificationCodeUseCase {
  constructor(
    @Inject(VerificationCodeRepository)
    private readonly verificationCodeRepository: VerificationCodeRepository,
    @Inject(CodeHasherService)
    private readonly codeHasher: CodeHasherService,
  ) {}

  async execute(
    dto: VerifyVerificationCodeDto,
  ): Promise<{ verified: boolean }> {
    const verificationCode =
      await this.verificationCodeRepository.findLatestByEmailAndPurpose(
        dto.email,
        dto.purpose,
      );

    if (
      !verificationCode ||
      verificationCode.status !== VerificationStatus.Pending
    ) {
      throw new UnauthorizedException('Invalid verification code');
    }

    if (verificationCode.isExpired()) {
      verificationCode.markAsExpired();
      await this.verificationCodeRepository.save(verificationCode);
      throw new UnauthorizedException('Verification code expired');
    }

    const isCodeValid = await this.codeHasher.compare(
      dto.code,
      verificationCode.codeHash,
    );

    if (!isCodeValid) {
      verificationCode.incrementAttempts();
      await this.verificationCodeRepository.save(verificationCode);
      throw new UnauthorizedException('Invalid verification code');
    }

    verificationCode.markAsVerified();
    await this.verificationCodeRepository.save(verificationCode);

    return {
      verified: true,
    };
  }
}
