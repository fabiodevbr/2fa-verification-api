export class VerifyVerificationCodeDto {
  email: string;

  code: string;

  purpose = 'login';
}
