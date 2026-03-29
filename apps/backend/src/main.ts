import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { Request, Response } from 'express';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  
  // Habilita validação global via decorators nas classes DTO
  app.useGlobalPipes(new ValidationPipe({
    whitelist: true,
    forbidNonWhitelisted: true,
    transform: true,
  }));

  // Habilita CORS p/ o frontend se conectar
  app.enableCors({
    origin: '*', // Em produção, mude p/ a URL real do frontend
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE',
    credentials: true,
  });

  const swaggerConfig = new DocumentBuilder()
    .setTitle('Fisio Link API')
    .setDescription('Documentação da API de autenticação, agenda, atendimento e avaliação do Fisio Link.')
    .setVersion('1.0.0')
    .addBearerAuth(
      {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        description: 'Token JWT emitido após autenticação via Clerk.',
      },
      'bearer',
    )
    .build();

  const document = SwaggerModule.createDocument(app, swaggerConfig);

  SwaggerModule.setup('docs', app, document, {
    customSiteTitle: 'Fisio Link Docs',
    swaggerOptions: {
      persistAuthorization: true,
      displayRequestDuration: true,
      docExpansion: 'none',
      tagsSorter: 'alpha',
      operationsSorter: 'alpha',
    },
    customCss: `
      .swagger-ui .topbar { display: none; }
      .swagger-ui .information-container.wrapper { padding-top: 24px; }
      .swagger-ui .scheme-container {
        background: linear-gradient(135deg, #f5fbff 0%, #eef7f2 100%);
        border: 1px solid #d9ebe3;
        border-radius: 14px;
        box-shadow: none;
      }
      .swagger-ui .opblock.opblock-post { border-color: #0f766e; background: rgba(15,118,110,.06); }
      .swagger-ui .opblock.opblock-get { border-color: #2563eb; background: rgba(37,99,235,.06); }
      .swagger-ui .opblock.opblock-patch { border-color: #c2410c; background: rgba(194,65,12,.06); }
      .swagger-ui .btn.authorize { background: #111827; border-color: #111827; }
    `,
  });

  app.use('/openapi.json', (_req: Request, res: Response) => {
    res.json(document);
  });

  app.use('/scalar/standalone.js', (_req: Request, res: Response) => {
    res.sendFile(require.resolve('@scalar/api-reference/browser/standalone.js'));
  });

  app.use('/reference', (_req: Request, res: Response) => {
    res.type('html').send(`<!doctype html>
<html lang="pt-BR">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Fisio Link Reference</title>
    <style>
      body {
        margin: 0;
        background: linear-gradient(180deg, #f7fbff 0%, #f5faf7 100%);
      }

      #app {
        min-height: 100vh;
      }
    </style>
  </head>
  <body>
    <div id="app"></div>
    <script src="/scalar/standalone.js"></script>
    <script>
      Scalar.createApiReference('#app', {
        url: '/openapi.json',
        proxyUrl: '',
      })
    </script>
  </body>
</html>`);
  });

  const port = process.env.BACKEND_PORT || 3333;
  await app.listen(port);
  console.log(`Application is running on: http://localhost:${port}`);
  console.log(`Swagger UI: http://localhost:${port}/docs`);
  console.log(`Scalar Reference: http://localhost:${port}/reference`);
}
bootstrap();
