import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { INestApplication } from '@nestjs/common';
import { Request, Response } from 'express';

async function bootstrap(): Promise<INestApplication> {
  const app = await NestFactory.create(AppModule, { rawBody: true });
  // Habilita CORS para permitir acesso do frontend
  app.enableCors();

  // No Vercel, o Express será gerenciado pelo runtime
  if (process.env.NODE_ENV !== 'production') {
    const port = process.env.BACKEND_PORT ?? 3001;
    await app.listen(port);
    console.log(`Backend rodando localmente em: http://localhost:${port}`);
  }

  await app.init();
  return app;
}

// Handler para o Vercel Serverless.
let cachedServer: (req: Request, res: Response) => void;

export default async (req: Request, res: Response) => {
  if (!cachedServer) {
    const app = await bootstrap();
    cachedServer = app.getHttpAdapter().getInstance() as (
      req: Request,
      res: Response,
    ) => void;
  }
  return cachedServer(req, res);
};

// Auto-boot para rodar localmente fora do Vercel CLI
if (require.main === module) {
  bootstrap().catch((err) => {
    console.error('Error during bootstrap:', err);
  });
}
