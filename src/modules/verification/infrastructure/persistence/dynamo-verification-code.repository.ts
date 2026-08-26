import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import {
  DynamoDBDocumentClient,
  GetCommand,
  PutCommand,
} from '@aws-sdk/lib-dynamodb';
import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { VerificationCode } from '../../domain/entities/verification-code.entity';
import { VerificationStatus } from '../../domain/enums/verification-status.enum';
import { VerificationCodeRepository } from '../../domain/repositories/verification-code.repository';

type VerificationCodeItem = {
  pk: string;
  sk: string;
  id: string;
  email: string;
  purpose: string;
  codeHash: string;
  status: VerificationStatus;
  attempts: number;
  expiresAt: string;
  createdAt: string;
  updatedAt: string;
  ttl: number;
};

@Injectable()
export class DynamoVerificationCodeRepository implements VerificationCodeRepository {
  private readonly client = DynamoDBDocumentClient.from(new DynamoDBClient({}));

  constructor(private readonly configService: ConfigService) {}

  async save(verificationCode: VerificationCode): Promise<void> {
    const item = this.toItem(verificationCode);

    await this.client.send(
      new PutCommand({
        TableName: this.getTableName(),
        Item: item,
      }),
    );
  }

  async findLatestByEmailAndPurpose(
    email: string,
    purpose: string,
  ): Promise<VerificationCode | null> {
    const response = await this.client.send(
      new GetCommand({
        TableName: this.getTableName(),
        Key: {
          pk: this.getPartitionKey(email),
          sk: this.getSortKey(purpose),
        },
      }),
    );

    if (!response.Item) {
      return null;
    }

    return this.toEntity(response.Item as VerificationCodeItem);
  }

  private toItem(verificationCode: VerificationCode): VerificationCodeItem {
    const props = verificationCode.toJSON();

    return {
      pk: this.getPartitionKey(props.email),
      sk: this.getSortKey(props.purpose),
      id: props.id,
      email: props.email,
      purpose: props.purpose,
      codeHash: props.codeHash,
      status: props.status,
      attempts: props.attempts,
      expiresAt: props.expiresAt.toISOString(),
      createdAt: props.createdAt.toISOString(),
      updatedAt: props.updatedAt.toISOString(),
      ttl: Math.floor(props.expiresAt.getTime() / 1000),
    };
  }

  private toEntity(item: VerificationCodeItem): VerificationCode {
    return VerificationCode.restore({
      id: item.id,
      email: item.email,
      purpose: item.purpose,
      codeHash: item.codeHash,
      status: item.status,
      attempts: item.attempts,
      expiresAt: new Date(item.expiresAt),
      createdAt: new Date(item.createdAt),
      updatedAt: new Date(item.updatedAt),
    });
  }

  private getPartitionKey(email: string): string {
    return `EMAIL#${email.toLowerCase()}`;
  }

  private getSortKey(purpose: string): string {
    return `PURPOSE#${purpose}`;
  }

  private getTableName(): string {
    return this.configService.getOrThrow<string>('verification.codesTableName');
  }
}
