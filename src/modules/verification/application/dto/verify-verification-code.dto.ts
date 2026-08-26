import { ApiProperty } from '@nestjs/swagger';

export class VerifyVerificationCodeDto {
  @ApiProperty({
    example: 'user@example.com',
    description: 'Email that received the pincode.',
  })
  email: string;

  @ApiProperty({
    example: '123456',
    description: 'Pincode sent by email.',
  })
  code: string;

  @ApiProperty({
    example: 'login',
    default: 'login',
    required: false,
    description: 'Verification flow identifier.',
  })
  purpose = 'login';
}
