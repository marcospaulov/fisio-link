import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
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
let cachedServer: any;
export default async (req: any, res: any) => {
  if (!cachedServer) {
    const app = await bootstrap();
    cachedServer = app.getHttpAdapter().getInstance();
  }
  return cachedServer(req, res);
};

// Auto-boot para rodar localmente fora do Vercel CLI (opcional dependendo de como você inicia local)
if (require.main === module) {
  bootstrap();
}

