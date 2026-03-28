/**
 * Must be imported first
 * Tracing: https://docs.opentelemetry.io/getting-started/nodejs
 */
import './tracing';

import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import {
  NestFastifyApplication,
  FastifyAdapter,
} from '@nestjs/platform-fastify';
import { ValidationPipe } from '@nestjs/common';
import { Logger } from 'nestjs-pino';
import type { IncomingMessage, ServerResponse } from 'node:http';

async function bootstrap() {
  const app = await NestFactory.create<NestFastifyApplication>(
    AppModule,
    new FastifyAdapter({ trustProxy: true }),
    { bufferLogs: true },
  );
  app.useLogger(app.get(Logger));
  app.enableShutdownHooks();
  app.enableCors();
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: false,
      forbidNonWhitelisted: false,
      transform: true,
    }),
  );

  app.setGlobalPrefix('domain');

  // Attach parsed body to raw objects so pino-http serializers can access them
  const fastify = app.getHttpAdapter().getInstance();
  fastify.addHook(
    'preHandler',
    (request: any, _reply: any, done: () => void) => {
      (request.raw as IncomingMessage & { body?: unknown }).body = request.body;
      done();
    },
  );
  fastify.addHook(
    'preSerialization',
    (
      _request: any,
      reply: any,
      payload: unknown,
      done: (err: null, payload: unknown) => void,
    ) => {
      (reply.raw as ServerResponse & { body?: unknown }).body = payload;
      done(null, payload);
    },
  );

  const port = process.env.PORT || 3000;
  await app.listen(port, '0.0.0.0');
  const logger = app.get(Logger);
  logger.log(`Server running on ${await app.getUrl()}`, 'Bootstrap');
}
void bootstrap();
