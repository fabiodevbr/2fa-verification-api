import { ApiProperty } from '@nestjs/swagger';

export class SendVerificationCodeDto {
  @ApiProperty({
    example: 'user@example.com',
    description: 'Email that will receive the pincode.',
  })
  email: string;

  @ApiProperty({
    example: 'login',
    default: 'login',
    required: false,
    description: 'Verification flow identifier.',
  })
  purpose = 'login';
}
