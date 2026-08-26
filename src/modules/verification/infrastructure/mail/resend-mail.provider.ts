import { Injectable, Logger } from '@nestjs/common';
import { MailProvider, SendVerificationCodeInput } from './mail.provider';

@Injectable()
export class ResendMailProvider implements MailProvider {
  private readonly logger = new Logger(ResendMailProvider.name);

  sendVerificationCode(input: SendVerificationCodeInput): Promise<void> {
    this.logger.log(
      `Verification code for ${input.to} (${input.purpose}): ${input.code}`,
    );

    return Promise.resolve();
  }
}
