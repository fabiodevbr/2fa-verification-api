import {
  GetSecretValueCommand,
  SecretsManagerClient,
} from '@aws-sdk/client-secrets-manager';
import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createTransport, Transporter } from 'nodemailer';
import { MailProvider, SendVerificationCodeInput } from './mail.provider';

type GmailCredentials = {
  user: string;
  appPassword: string;
  from?: string;
};

@Injectable()
export class GmailMailProvider implements MailProvider {
  private readonly logger = new Logger(GmailMailProvider.name);
  private readonly secretsManagerClient = new SecretsManagerClient({});
  private credentials?: GmailCredentials;
  private transporter?: Transporter;

  constructor(private readonly configService: ConfigService) {}

  async sendVerificationCode(input: SendVerificationCodeInput): Promise<void> {
    const credentials = await this.getCredentials();
    const transporter = await this.getTransporter();

    await transporter.sendMail({
      from: credentials.from ?? credentials.user,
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

  private async getTransporter(): Promise<Transporter> {
    if (!this.transporter) {
      const credentials = await this.getCredentials();

      this.transporter = createTransport({
        service: 'gmail',
        auth: {
          user: credentials.user,
          pass: credentials.appPassword,
        },
      });
    }

    return this.transporter;
  }

  private async getCredentials(): Promise<GmailCredentials> {
    if (!this.credentials) {
      this.credentials = await this.loadCredentials();
    }

    return this.credentials;
  }

  private async loadCredentials(): Promise<GmailCredentials> {
    const secretId = this.configService.get<string>('mail.gmailSecretId');

    if (secretId) {
      return this.loadCredentialsFromSecretsManager(secretId);
    }

    return {
      user: this.configService.getOrThrow<string>('mail.gmailUser'),
      appPassword: this.configService.getOrThrow<string>(
        'mail.gmailAppPassword',
      ),
      from: this.configService.get<string>('mail.from'),
    };
  }

  private async loadCredentialsFromSecretsManager(
    secretId: string,
  ): Promise<GmailCredentials> {
    const response = await this.secretsManagerClient.send(
      new GetSecretValueCommand({
        SecretId: secretId,
      }),
    );

    if (!response.SecretString) {
      throw new Error(`Secret ${secretId} does not contain a string value`);
    }

    const secret = JSON.parse(response.SecretString) as Partial<{
      GMAIL_USER: string;
      GMAIL_APP_PASSWORD: string;
      MAIL_FROM: string;
      gmailUser: string;
      gmailAppPassword: string;
      mailFrom: string;
    }>;

    const user = secret.GMAIL_USER ?? secret.gmailUser;
    const appPassword = secret.GMAIL_APP_PASSWORD ?? secret.gmailAppPassword;

    if (!user || !appPassword) {
      throw new Error(
        `Secret ${secretId} must contain GMAIL_USER and GMAIL_APP_PASSWORD`,
      );
    }

    return {
      user,
      appPassword,
      from: secret.MAIL_FROM ?? secret.mailFrom ?? user,
    };
  }
}
