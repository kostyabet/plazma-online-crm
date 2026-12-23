import { Test, type TestingModule } from '@nestjs/testing';
import { ValidationPipe, type INestApplication } from '@nestjs/common';
import request from 'supertest';
import { AppModule } from '../src/app.module';

/**
 * E2E против реальной сид-БД (4 демо-заявки). Повторяем boot-настройки из
 * main.ts: глобальный префикс /api и ValidationPipe с whitelist/transform —
 * без них роутинг/валидация ведут себя иначе. Мутирующих запросов не делаем
 * (только 400-кейсы), поэтому БД остаётся неизменной.
 */
describe('Orders (e2e)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleRef: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleRef.createNestApplication();
    app.setGlobalPrefix('api');
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    );
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  describe('GET /api/orders/:number', () => {
    it('853933 → 200 с ожидаемыми статусами, позициями и totals', async () => {
      const res = await request(app.getHttpServer()).get('/api/orders/853933').expect(200);

      expect(res.body.processingStatus).toBe('offer_ready');
      expect(res.body.paymentStatus).toBe('unpaid');
      expect(res.body.items).toHaveLength(10);

      const pending = res.body.items.filter((i: { status: string }) => i.status === 'pending');
      expect(pending).toHaveLength(1);
      expect(pending[0].position).toBe(10);
      expect(pending[0].supplierName).toBeNull();
      expect(pending[0].unitPriceKopecks).toBeNull();

      expect(res.body.totals.pricedKopecks).toBe(13178600);
      expect(res.body.totals.pricedCount).toBe(9);
      expect(res.body.totals.pendingCount).toBe(1);
      expect(res.body.totals.totalCount).toBe(10);
    });

    it('несуществующий номер → 404', async () => {
      await request(app.getHttpServer()).get('/api/orders/NOPE').expect(404);
    });
  });

  describe('GET /api/orders', () => {
    it('→ 200, массив из ≥4 заявок, содержит 853933', async () => {
      const res = await request(app.getHttpServer()).get('/api/orders').expect(200);

      expect(Array.isArray(res.body)).toBe(true);
      expect(res.body.length).toBeGreaterThanOrEqual(4);
      const numbers = res.body.map((o: { number: string }) => o.number);
      expect(numbers).toContain('853933');
    });
  });

  describe('PATCH /api/orders/:number/status', () => {
    it('пустое тело → 400', async () => {
      await request(app.getHttpServer()).patch('/api/orders/853933/status').send({}).expect(400);
    });

    it('недопустимый переход offer_ready → received → 400', async () => {
      await request(app.getHttpServer())
        .patch('/api/orders/853933/status')
        .send({ processingStatus: 'received' })
        .expect(400);
    });
  });

  describe('GET /api/orders/:number/invoice', () => {
    it('→ 200 PDF-attachment, тело начинается с %PDF', async () => {
      const res = await request(app.getHttpServer())
        .get('/api/orders/853933/invoice')
        .buffer(true)
        .parse((response, callback) => {
          const chunks: Buffer[] = [];
          response.on('data', (chunk: Buffer) => chunks.push(chunk));
          response.on('end', () => callback(null, Buffer.concat(chunks)));
        })
        .expect(200);

      expect(res.headers['content-type']).toContain('application/pdf');
      expect(res.headers['content-disposition']).toContain('attachment');

      const body = res.body as Buffer;
      expect(Buffer.isBuffer(body)).toBe(true);
      expect(body.subarray(0, 4).toString('latin1')).toBe('%PDF');
    });
  });
});
