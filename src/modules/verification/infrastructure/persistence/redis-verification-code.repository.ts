import { Injectable } from '@nestjs/common';
import { VerificationCode } from '../../domain/entities/verification-code.entity';
import { VerificationCodeRepository } from '../../domain/repositories/verification-code.repository';

@Injectable()
export class RedisVerificationCodeRepository implements VerificationCodeRepository {
  private readonly storage = new Map<string, VerificationCode>();

  save(verificationCode: VerificationCode): Promise<void> {
    this.storage.set(
      this.getKey(verificationCode.email, verificationCode.purpose),
      verificationCode,
    );

    return Promise.resolve();
  }

  findLatestByEmailAndPurpose(
    email: string,
    purpose: string,
  ): Promise<VerificationCode | null> {
    return Promise.resolve(
      this.storage.get(this.getKey(email, purpose)) ?? null,
    );
  }

  private getKey(email: string, purpose: string): string {
    return `${purpose}:${email.toLowerCase()}`;
  }
}
