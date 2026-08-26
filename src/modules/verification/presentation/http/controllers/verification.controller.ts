import { Body, Controller, Post } from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiBody,
  ApiCreatedResponse,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { SendVerificationCodeDto } from '../../../application/dto/send-verification-code.dto';
import { VerifyVerificationCodeDto } from '../../../application/dto/verify-verification-code.dto';
import { ResendVerificationCodeUseCase } from '../../../application/use-cases/resend-verification-code.use-case';
import { SendVerificationCodeUseCase } from '../../../application/use-cases/send-verification-code.use-case';
import { VerifyVerificationCodeUseCase } from '../../../application/use-cases/verify-verification-code.use-case';

@ApiTags('verification')
@Controller('verification')
export class VerificationController {
  constructor(
    private readonly sendVerificationCodeUseCase: SendVerificationCodeUseCase,
    private readonly resendVerificationCodeUseCase: ResendVerificationCodeUseCase,
    private readonly verifyVerificationCodeUseCase: VerifyVerificationCodeUseCase,
  ) {}

  @Post('send')
  @ApiBody({ type: SendVerificationCodeDto })
  @ApiCreatedResponse({
    description: 'Verification code sent successfully.',
    schema: {
      example: {
        expiresAt: '2026-08-26T15:35:00.000Z',
      },
    },
  })
  @ApiBadRequestResponse({ description: 'Invalid request payload.' })
  send(@Body() dto: SendVerificationCodeDto): Promise<{ expiresAt: Date }> {
    return this.sendVerificationCodeUseCase.execute(dto);
  }

  @Post('resend')
  @ApiBody({ type: SendVerificationCodeDto })
  @ApiCreatedResponse({
    description: 'Verification code resent successfully.',
    schema: {
      example: {
        expiresAt: '2026-08-26T15:35:00.000Z',
      },
    },
  })
  @ApiBadRequestResponse({ description: 'Invalid request payload.' })
  resend(@Body() dto: SendVerificationCodeDto): Promise<{ expiresAt: Date }> {
    return this.resendVerificationCodeUseCase.execute(dto);
  }

  @Post('verify')
  @ApiBody({ type: VerifyVerificationCodeDto })
  @ApiCreatedResponse({
    description: 'Verification code validated successfully.',
    schema: {
      example: {
        verified: true,
      },
    },
  })
  @ApiBadRequestResponse({ description: 'Invalid request payload.' })
  @ApiUnauthorizedResponse({
    description: 'Verification code is invalid or expired.',
  })
  verify(
    @Body() dto: VerifyVerificationCodeDto,
  ): Promise<{ verified: boolean }> {
    return this.verifyVerificationCodeUseCase.execute(dto);
  }
}
