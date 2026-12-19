import 'reflect-metadata';
import 'mongoose';
import 'class-validator';
import 'class-transformer';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import cookieParser from 'cookie-parser';
import type { NextFunction, Request, Response } from 'express';
import helmet from 'helmet';
import { AppModule } from './app.module';
import { HttpExceptionFilter } from './common/filters/http-exception.filter';
import { EnvConfig } from './config/env.validation';

function isAllowedOrigin(
  origin: string,
  allowedOrigins: string[],
  hostHeader: string | undefined,
): boolean {
  if (allowedOrigins.includes(origin)) {
    return true;
  }
  if (hostHeader) {
    if (origin === `https://${hostHeader}` || origin === `http://${hostHeader}`) {
      return true;
    }
  }
  return false;
}

async function createNestApp(): Promise<INestApplication> {
  const app = await NestFactory.create(AppModule);
  const configService = app.get(ConfigService<EnvConfig, true>);
  const corsOriginsRaw = configService.get('CORS_ORIGINS', { infer: true });
  const allowedOrigins = corsOriginsRaw
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);

  app.use(helmet());
  app.use(cookieParser());

  // Origin check for cookie-authenticated state-changing browser requests (CSRF defense-in-depth).
  app.use((req: Request, res: Response, next: NextFunction) => {
    const method = req.method.toUpperCase();
    const isMutating = ['POST', 'PUT', 'PATCH', 'DELETE'].includes(method);
    const origin = req.headers.origin;
    if (
      isMutating &&
      origin &&
      !isAllowedOrigin(origin, allowedOrigins, req.headers.host)
    ) {
      res.status(403).json({
        statusCode: 403,
        error: 'Forbidden',
        message: 'Cross-origin request blocked by CSRF origin policy',
        path: req.url,
        timestamp: new Date().toISOString(),
      });
      return;
    }
    next();
  });

  app.enableCors({
    origin: (
      origin: string | undefined,
      callback: (err: Error | null, allow?: boolean) => void,
    ) => {
      if (
        !origin ||
        allowedOrigins.includes(origin) ||
        origin.endsWith('.vercel.app')
      ) {
        callback(null, true);
        return;
      }
      callback(new Error('Not allowed by CORS'), false);
    },
    credentials: true,
  });

  app.setGlobalPrefix('api/v1');
  app.useGlobalFilters(new HttpExceptionFilter());

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  const swaggerConfig = new DocumentBuilder()
    .setTitle('Website Builder API')
    .setDescription('Multi-tenant visual website builder REST API')
    .setVersion('1.0')
    .addCookieAuth('access_token')
    .build();
  try {
    const document = SwaggerModule.createDocument(app, swaggerConfig);
    SwaggerModule.setup('api/docs', app, document);
  } catch {
    // Skip Swagger UI static setup if swagger-ui-dist assets are unavailable in serverless bundles.
  }

  const expressInstance = app.getHttpAdapter().getInstance() as {
    set?: (setting: string, val: unknown) => void;
  };
  if (typeof expressInstance?.set === 'function') {
    expressInstance.set('trust proxy', 1);
  }

  return app;
}

type RequestHandler = (req: Request, res: Response) => void;

let cachedHandler: RequestHandler | null = null;
let appInitPromise: Promise<RequestHandler> | null = null;

async function getServerlessHandler(): Promise<RequestHandler> {
  if (cachedHandler) {
    return cachedHandler;
  }
  if (!appInitPromise) {
    appInitPromise = createNestApp()
      .then(async (app) => {
        await app.init();
        const instance = app.getHttpAdapter().getInstance() as RequestHandler;
        cachedHandler = instance;
        return instance;
      })
      .catch((error: unknown) => {
        appInitPromise = null;
        throw error;
      });
  }
  return appInitPromise;
}

export default async function handler(
  req: Request,
  res: Response,
): Promise<void> {
  const instance = await getServerlessHandler();
  instance(req, res);
}

async function bootstrap(): Promise<void> {
  const app = await createNestApp();
  const configService = app.get(ConfigService<EnvConfig, true>);
  const port = configService.get('API_PORT', { infer: true });
  const listenPort = process.env.PORT ?? port;
  await app.listen(listenPort);
}

if (!process.env.VERCEL) {
  void bootstrap();
}
