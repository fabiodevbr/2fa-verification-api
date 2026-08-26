import { randomUUID } from 'node:crypto';
import { VerificationStatus } from '../enums/verification-status.enum';

type VerificationCodeProps = {
  id: string;
  email: string;
  purpose: string;
  codeHash: string;
  status: VerificationStatus;
  attempts: number;
  expiresAt: Date;
  createdAt: Date;
  updatedAt: Date;
};

export class VerificationCode {
  private readonly props: VerificationCodeProps;

  private constructor(props: VerificationCodeProps) {
    this.props = props;
  }

  static create(input: {
    email: string;
    purpose: string;
    codeHash: string;
    ttlInSeconds: number;
  }): VerificationCode {
    const now = new Date();

    return new VerificationCode({
      id: randomUUID(),
      email: input.email,
      purpose: input.purpose,
      codeHash: input.codeHash,
      status: VerificationStatus.Pending,
      attempts: 0,
      expiresAt: new Date(now.getTime() + input.ttlInSeconds * 1000),
      createdAt: now,
      updatedAt: now,
    });
  }

  static restore(props: VerificationCodeProps): VerificationCode {
    return new VerificationCode(props);
  }

  get id(): string {
    return this.props.id;
  }

  get email(): string {
    return this.props.email;
  }

  get purpose(): string {
    return this.props.purpose;
  }

  get codeHash(): string {
    return this.props.codeHash;
  }

  get status(): VerificationStatus {
    if (this.isExpired() && this.props.status === VerificationStatus.Pending) {
      return VerificationStatus.Expired;
    }

    return this.props.status;
  }

  get attempts(): number {
    return this.props.attempts;
  }

  get expiresAt(): Date {
    return this.props.expiresAt;
  }

  isExpired(now = new Date()): boolean {
    return this.props.expiresAt.getTime() <= now.getTime();
  }

  incrementAttempts(): void {
    this.props.attempts += 1;
    this.touch();
  }

  markAsVerified(): void {
    this.props.status = VerificationStatus.Verified;
    this.touch();
  }

  markAsExpired(): void {
    this.props.status = VerificationStatus.Expired;
    this.touch();
  }

  toJSON(): VerificationCodeProps {
    return { ...this.props };
  }

  private touch(): void {
    this.props.updatedAt = new Date();
  }
}
