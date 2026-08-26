export type SendVerificationCodeInput = {
  to: string;
  code: string;
  purpose: string;
};

export abstract class MailProvider {
  abstract sendVerificationCode(
    input: SendVerificationCodeInput,
  ): Promise<void>;
}
