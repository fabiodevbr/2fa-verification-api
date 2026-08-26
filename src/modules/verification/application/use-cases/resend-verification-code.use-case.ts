import { Injectable } from '@nestjs/common';
import { SendVerificationCodeDto } from '../dto/send-verification-code.dto';
import { SendVerificationCodeUseCase } from './send-verification-code.use-case';

@Injectable()
export class ResendVerificationCodeUseCase {
  constructor(
    private readonly sendVerificationCodeUseCase: SendVerificationCodeUseCase,
  ) {}

  execute(dto: SendVerificationCodeDto): Promise<{ expiresAt: Date }> {
    return this.sendVerificationCodeUseCase.execute(dto);
  }
}
