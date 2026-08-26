import { Body, Controller, Post } from '@nestjs/common';
import { SendVerificationCodeDto } from '../../../application/dto/send-verification-code.dto';
import { VerifyVerificationCodeDto } from '../../../application/dto/verify-verification-code.dto';
import { ResendVerificationCodeUseCase } from '../../../application/use-cases/resend-verification-code.use-case';
import { SendVerificationCodeUseCase } from '../../../application/use-cases/send-verification-code.use-case';
import { VerifyVerificationCodeUseCase } from '../../../application/use-cases/verify-verification-code.use-case';

@Controller('verification')
export class VerificationController {
  constructor(
    private readonly sendVerificationCodeUseCase: SendVerificationCodeUseCase,
    private readonly resendVerificationCodeUseCase: ResendVerificationCodeUseCase,
    private readonly verifyVerificationCodeUseCase: VerifyVerificationCodeUseCase,
  ) {}

  @Post('send')
  send(@Body() dto: SendVerificationCodeDto): Promise<{ expiresAt: Date }> {
    return this.sendVerificationCodeUseCase.execute(dto);
  }

  @Post('resend')
  resend(@Body() dto: SendVerificationCodeDto): Promise<{ expiresAt: Date }> {
    return this.resendVerificationCodeUseCase.execute(dto);
  }

  @Post('verify')
  verify(
    @Body() dto: VerifyVerificationCodeDto,
  ): Promise<{ verified: boolean }> {
    return this.verifyVerificationCodeUseCase.execute(dto);
  }
}
