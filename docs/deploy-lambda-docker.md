# Deploy AWS Lambda with Docker

This project can run as a regular NestJS HTTP server locally or as an AWS Lambda container image in production.

## 1. Create the Gmail secret

Create a secret in AWS Secrets Manager.

Recommended secret name:

```txt
2fa-verification-api/gmail
```

Secret value:

```json
{
  "GMAIL_USER": "your-email@gmail.com",
  "GMAIL_APP_PASSWORD": "your-16-digit-google-app-password",
  "MAIL_FROM": "2FA Verification <your-email@gmail.com>"
}
```

Use a Google App Password, not your normal Gmail password.

## 2. Create the DynamoDB table

Create a DynamoDB table for verification codes:

```txt
Table name: verification-codes
Partition key: pk
Sort key: sk
Billing mode: On-demand
TTL attribute: ttl
```

Enable TTL:

```bash
aws dynamodb update-time-to-live --table-name verification-codes --region sa-east-1 --time-to-live-specification "Enabled=true,AttributeName=ttl"
```

## 3. Build the Lambda image locally

```bash
npm run docker:build
```

Optional local Lambda runtime test:

```bash
npm run docker:run
```

In another terminal:

```bash
curl -XPOST 'http://localhost:9000/2015-03-31/functions/function/invocations' \
  -H 'content-type: application/json' \
  -d '{
    "version": "2.0",
    "routeKey": "GET /health",
    "rawPath": "/health",
    "requestContext": {
      "http": {
        "method": "GET",
        "path": "/health",
        "sourceIp": "127.0.0.1",
        "userAgent": "curl"
      }
    },
    "headers": {}
  }'
```

## 4. Create an ECR repository

```bash
aws ecr create-repository \
  --repository-name 2fa-verification-api \
  --region us-east-1
```

## 5. Push the image to ECR

Set these variables:

```bash
export AWS_REGION=us-east-1
export AWS_ACCOUNT_ID=123456789012
export ECR_REPOSITORY=2fa-verification-api
export IMAGE_TAG=latest
```

Login:

```bash
aws ecr get-login-password --region "$AWS_REGION" \
  | docker login --username AWS --password-stdin "$AWS_ACCOUNT_ID.dkr.ecr.$AWS_REGION.amazonaws.com"
```

Tag and push:

```bash
docker tag 2fa-verification-api:lambda \
  "$AWS_ACCOUNT_ID.dkr.ecr.$AWS_REGION.amazonaws.com/$ECR_REPOSITORY:$IMAGE_TAG"

docker push "$AWS_ACCOUNT_ID.dkr.ecr.$AWS_REGION.amazonaws.com/$ECR_REPOSITORY:$IMAGE_TAG"
```

## 6. Create the Lambda function

Create an IAM role for Lambda with:

```txt
AWSLambdaBasicExecutionRole
```

Add an inline policy allowing the function to read only the Gmail secret:

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": ["secretsmanager:GetSecretValue"],
      "Resource": "arn:aws:secretsmanager:us-east-1:123456789012:secret:2fa-verification-api/gmail-*"
    }
  ]
}
```

Add DynamoDB access for the verification codes table:

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": [
        "dynamodb:GetItem",
        "dynamodb:PutItem"
      ],
      "Resource": "arn:aws:dynamodb:sa-east-1:123456789012:table/verification-codes"
    }
  ]
}
```

Create the function from the container image:

```bash
aws lambda create-function \
  --function-name 2fa-verification-api \
  --package-type Image \
  --code ImageUri="$AWS_ACCOUNT_ID.dkr.ecr.$AWS_REGION.amazonaws.com/$ECR_REPOSITORY:$IMAGE_TAG" \
  --role arn:aws:iam::$AWS_ACCOUNT_ID:role/your-lambda-role-name \
  --region "$AWS_REGION" \
  --timeout 15 \
  --memory-size 512
```

Configure environment variables:

```bash
aws lambda update-function-configuration \
  --function-name 2fa-verification-api \
  --region "$AWS_REGION" \
  --environment 'Variables={GMAIL_SECRET_ID=2fa-verification-api/gmail,VERIFICATION_DEFAULT_PURPOSE=login,VERIFICATION_CODE_TTL_SECONDS=300,VERIFICATION_CODES_TABLE_NAME=verification-codes}'
```

## 7. Create API Gateway

In AWS Console:

1. Open API Gateway.
2. Create an HTTP API.
3. Add an integration pointing to the `2fa-verification-api` Lambda.
4. Add a catch-all route:

```txt
ANY /{proxy+}
```

5. Deploy the API.

Your routes will be available at:

```txt
https://your-api-id.execute-api.us-east-1.amazonaws.com/health
https://your-api-id.execute-api.us-east-1.amazonaws.com/docs
https://your-api-id.execute-api.us-east-1.amazonaws.com/verification/send
https://your-api-id.execute-api.us-east-1.amazonaws.com/verification/verify
```

## 8. Cost safety checklist

- Do not enable provisioned concurrency.
- Use API Gateway HTTP API, not REST API, unless you need REST-only features.
- Set CloudWatch log retention to 7 or 14 days.
- Create an AWS Budget alert.
- Avoid NAT Gateway for this project.
- Remove old ECR image tags periodically.
