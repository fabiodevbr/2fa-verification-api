import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createTransport, Transporter } from 'nodemailer';
import { MailProvider, SendVerificationCodeInput } from './mail.provider';

@Injectable()
export class GmailMailProvider implements MailProvider {
  private readonly logger = new Logger(GmailMailProvider.name);
  private transporter?: Transporter;

  constructor(private readonly configService: ConfigService) {}

  async sendVerificationCode(input: SendVerificationCodeInput): Promise<void> {
    const transporter = this.getTransporter();
    const gmailUser = this.getGmailUser();

    await transporter.sendMail({
      from: this.configService.get<string>('mail.from') ?? gmailUser,
      to: input.to,
      subject: 'Seu codigo de verificacao',
      text: `Seu codigo de verificacao e: ${input.code}`,
      html: `
        <p>Seu codigo de verificacao para <strong>${input.purpose}</strong> e:</p>
        <h1 style="letter-spacing: 4px;">${input.code}</h1>
        <p>Este codigo expira em alguns minutos.</p>
      `,
    });

    this.logger.log(`Verification code sent to ${input.to}`);
  }

  private getTransporter(): Transporter {
    if (!this.transporter) {
      this.transporter = createTransport({
        service: 'gmail',
        auth: {
          user: this.getGmailUser(),
          pass: this.getGmailAppPassword(),
        },
      });
    }

    return this.transporter;
  }

  private getGmailUser(): string {
    return this.configService.getOrThrow<string>('mail.gmailUser');
  }

  private getGmailAppPassword(): string {
    return this.configService.getOrThrow<string>('mail.gmailAppPassword');
  }
}
