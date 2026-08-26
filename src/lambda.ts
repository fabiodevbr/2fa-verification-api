import { createRequire } from 'node:module';
import { APIGatewayProxyEventV2, Context } from 'aws-lambda';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { setupSwagger } from './setup-swagger';

const nodeRequire = createRequire(__filename);
const serverlessHttp = nodeRequire(
  'serverless-http',
) as typeof import('serverless-http');

type ServerlessHandler = ReturnType<typeof serverlessHttp>;
type ServerlessApplication = Parameters<typeof serverlessHttp>[0];

let cachedHandler: ServerlessHandler;

async function bootstrap(): Promise<ServerlessHandler> {
  const app = await NestFactory.create(AppModule);
  setupSwagger(app);
  await app.init();

  const expressApp = app
    .getHttpAdapter()
    .getInstance() as unknown as ServerlessApplication;

  return serverlessHttp(expressApp);
}

export const handler = async (
  event: APIGatewayProxyEventV2,
  context: Context,
): Promise<object> => {
  cachedHandler = cachedHandler ?? (await bootstrap());

  return cachedHandler(event, context);
};
