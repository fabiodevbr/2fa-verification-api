# 2FA Verification API

API para envio e validacao de codigos 2FA por email, construida com NestJS e preparada para deploy serverless na AWS usando Lambda container image.

O objetivo do projeto e demonstrar uma API pequena, mas com decisoes reais de producao: arquitetura em camadas, Swagger, Docker, AWS Lambda, API Gateway, Secrets Manager e DynamoDB com TTL.

## Live Demo

Teste a API diretamente pelo Swagger publicado:

[Open Swagger UI](https://lzhzcbpbs4.execute-api.sa-east-1.amazonaws.com/docs#/)

## Features

- Envio de PIN code por email via Gmail SMTP.
- Reenvio de codigo com invalidacao do codigo anterior.
- Validacao do codigo com hash seguro.
- Expiracao logica do codigo na API.
- Limpeza automatica com DynamoDB TTL.
- Swagger UI em `/docs`.
- Healthcheck em `/health`.
- Runtime local via NestJS.
- Runtime AWS via Lambda container image.

## Architecture

```txt
Client / Swagger
      |
      v
API Gateway HTTP API
      |
      v
AWS Lambda Container Image
      |
      +--> NestJS Verification Module
      |
      +--> AWS Secrets Manager
      |       GMAIL_USER
      |       GMAIL_APP_PASSWORD
      |       MAIL_FROM
      |
      +--> DynamoDB
              verification-codes
              pk + sk
              ttl
```

## Tech Stack

<p>
  <img alt="Node.js" src="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/nodejs/nodejs-original.svg" width="42" height="42" />
  <img alt="NestJS" src="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/nestjs/nestjs-original.svg" width="42" height="42" />
  <img alt="TypeScript" src="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/typescript/typescript-original.svg" width="42" height="42" />
  <img alt="Docker" src="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/docker/docker-original.svg" width="42" height="42" />
  <img alt="AWS" src="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/amazonwebservices/amazonwebservices-original-wordmark.svg" width="42" height="42" />
  <img alt="Swagger" src="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/swagger/swagger-original.svg" width="42" height="42" />
</p>

| Technology | Usage |
| --- | --- |
| Node.js | JavaScript runtime |
| NestJS | HTTP API framework |
| TypeScript | Static typing |
| Swagger / OpenAPI | API documentation and testing |
| Docker | Lambda container image packaging |
| AWS Lambda | Serverless compute |
| API Gateway HTTP API | Public HTTP routing |
| AWS Secrets Manager | Gmail credential storage |
| DynamoDB | Verification code persistence with TTL |
| Nodemailer | Gmail SMTP integration |

## Project Structure

```txt
src/
  main.ts
  lambda.ts
  setup-swagger.ts
  app.module.ts
  health/
    health.controller.ts
    health.module.ts
  modules/
    verification/
      domain/
        entities/
        enums/
        repositories/
        services/
      application/
        dto/
        use-cases/
      infrastructure/
        mail/
        persistence/
        security/
      presentation/
        http/
  shared/
    config/
```

The `verification` module follows a layered approach:

- `domain`: entities, enums, repository contracts and domain services.
- `application`: use cases and DTOs.
- `infrastructure`: AWS/DynamoDB, email and security implementations.
- `presentation`: HTTP controllers and decorators.

## API Endpoints

```txt
GET  /health
GET  /docs
GET  /docs-json
POST /verification/send
POST /verification/resend
POST /verification/verify
```

### Send Code

```http
POST /verification/send
Content-Type: application/json
```

```json
{
  "email": "user@example.com",
  "purpose": "login"
}
```

### Resend Code

```http
POST /verification/resend
Content-Type: application/json
```

```json
{
  "email": "user@example.com",
  "purpose": "login"
}
```

### Verify Code

```http
POST /verification/verify
Content-Type: application/json
```

```json
{
  "email": "user@example.com",
  "code": "123456",
  "purpose": "login"
}
```

## Verification Flow

```txt
/send or /resend
  1. Generate a 6-digit code.
  2. Hash the code.
  3. Store the hash in DynamoDB.
  4. Set expiresAt and ttl.
  5. Send the plain code by email.

/verify
  1. Load the record from DynamoDB.
  2. Reject if missing, expired or already used.
  3. Compare the submitted code with the stored hash.
  4. Mark the record as verified.
```

`expiresAt` is used for immediate business validation. DynamoDB `ttl` is used for eventual cleanup, because TTL deletion is asynchronous.

## Environment Variables

Local development can use `.env`:

```env
PORT=3000
VERIFICATION_DEFAULT_PURPOSE=login
VERIFICATION_CODE_TTL_SECONDS=300
VERIFICATION_CODES_TABLE_NAME=verification-codes

GMAIL_USER=your-email@gmail.com
GMAIL_APP_PASSWORD=your-google-app-password
MAIL_FROM="2FA Verification <your-email@gmail.com>"
```

Production should use Secrets Manager:

```env
GMAIL_SECRET_ID=2fa-verification-api/gmail
VERIFICATION_DEFAULT_PURPOSE=login
VERIFICATION_CODE_TTL_SECONDS=300
VERIFICATION_CODES_TABLE_NAME=verification-codes
```

Secrets Manager value:

```json
{
  "GMAIL_USER": "your-email@gmail.com",
  "GMAIL_APP_PASSWORD": "your-google-app-password",
  "MAIL_FROM": "2FA Verification <your-email@gmail.com>"
}
```

## DynamoDB

Recommended table:

```txt
Table name: verification-codes
Partition key: pk
Sort key: sk
Billing mode: On-demand
TTL attribute: ttl
```

Item shape:

```json
{
  "pk": "EMAIL#user@example.com",
  "sk": "PURPOSE#login",
  "id": "uuid",
  "email": "user@example.com",
  "purpose": "login",
  "codeHash": "hash",
  "status": "pending",
  "attempts": 0,
  "expiresAt": "2026-08-26T20:30:00.000Z",
  "ttl": 1787776200
}
```

## Local Development

Install dependencies:

```bash
npm install
```

Run locally:

```bash
npm run start:dev
```

Open Swagger:

```txt
http://localhost:3000/docs
```

## Docker

Build Lambda-compatible image:

```bash
npm run docker:build
```

Run locally with the Lambda Runtime Interface Emulator:

```bash
npm run docker:run
```

## AWS Deploy

The detailed deploy guide is available at:

```txt
docs/deploy-lambda-docker.md
```

High-level flow:

```txt
Docker build
  -> ECR push
  -> Lambda deploy new image
  -> API Gateway HTTP API
  -> Secrets Manager
  -> DynamoDB
```

The Lambda execution role needs:

```txt
secretsmanager:GetSecretValue
dynamodb:GetItem
dynamodb:PutItem
```

## Useful Commands

```bash
npm run build
npm run lint
npm test -- --runInBand
npm run test:e2e -- --runInBand
```

## Cost Notes

This project is designed to avoid always-on compute:

- Lambda is request-driven.
- DynamoDB uses on-demand capacity.
- DynamoDB TTL cleans expired verification records.
- Secrets Manager stores credentials outside the image and repository.

Avoid enabling provisioned concurrency or adding NAT Gateway unless the architecture changes.
