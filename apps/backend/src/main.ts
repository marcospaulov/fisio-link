import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  // Garante que o backend escute na porta correta (3001) para não conflitar com o frontend
  const port = process.env.BACKEND_PORT ?? 3001;
  await app.listen(port);
  console.log(`Backend rodando em: http://localhost:${port}`);
}
bootstrap().catch((err) => {
  console.error('Error starting server:', err);
  process.exit(1);
});
