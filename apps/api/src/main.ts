import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module';

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create(AppModule);

  // Все маршруты под /api (фронт ходит на /api/...).
  app.setGlobalPrefix('api');

  // Swagger UI → /api/docs, OpenAPI JSON → /api/docs-json (можно открыть в Redoc).
  const swaggerConfig = new DocumentBuilder()
    .setTitle('Кабинет покупателя — API')
    .setDescription(
      'REST API прототипа кабинета покупателя: заявки, статусы обработки/оплаты и PDF-счёт. ' +
        'Все данные учебные.',
    )
    .setVersion('1.1.0')
    .addTag('orders', 'Заявки и их статусы')
    .addTag('invoices', 'PDF-счёт')
    .addTag('health', 'Служебное')
    .build();
  const document = SwaggerModule.createDocument(app, swaggerConfig);
  SwaggerModule.setup('api/docs', app, document, {
    customSiteTitle: 'Кабинет покупателя — API docs',
  });

  // CORS для веб-клиента. В проде CORS_ORIGIN задаётся явно.
  app.enableCors({
    origin: process.env.CORS_ORIGIN?.split(',') ?? true,
    credentials: true,
  });

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  const port = Number(process.env.PORT ?? 3000);
  await app.listen(port, '0.0.0.0');

  console.log(`API запущен на http://localhost:${port}/api (docs: /api/docs)`);
}

void bootstrap();
