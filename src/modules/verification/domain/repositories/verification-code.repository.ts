import { VerificationCode } from '../entities/verification-code.entity';

export abstract class VerificationCodeRepository {
  abstract save(verificationCode: VerificationCode): Promise<void>;

  abstract findLatestByEmailAndPurpose(
    email: string,
    purpose: string,
  ): Promise<VerificationCode | null>;
}
