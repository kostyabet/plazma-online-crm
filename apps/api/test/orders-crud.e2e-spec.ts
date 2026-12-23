import { Test, type TestingModule } from '@nestjs/testing';
import { ValidationPipe, type INestApplication } from '@nestjs/common';
import request from 'supertest';
import { AppModule } from '../src/app.module';

/**
 * E2E для CRUD-операций над заявками и demo-force смены статуса.
 * Все мутации очищаются за собой: созданные заявки удаляются, а seed-заявка
 * 853933 возвращается к исходному offer_ready/unpaid в afterAll.
 */
describe('Orders CRUD (e2e)', () => {
  let app: INestApplication;
  const createdNumbers: string[] = [];

  beforeAll(async () => {
    const moduleRef: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleRef.createNestApplication();
    app.setGlobalPrefix('api');
    app.useGlobalPipes(
      new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }),
    );
    await app.init();
  });

  afterAll(async () => {
    // Подчистить всё, что могло остаться от упавших ассертов.
    for (const number of createdNumbers) {
      await request(app.getHttpServer()).delete(`/api/orders/${number}`);
    }
    // Вернуть seed-заявку в исходное состояние (на случай, если force-тест упал
    // после мутации до revert).
    await request(app.getHttpServer())
      .patch('/api/orders/853933/status')
      .send({ processingStatus: 'offer_ready', paymentStatus: 'unpaid', force: true });
    await app.close();
  });

  describe('POST /api/orders', () => {
    it('создаёт заявку с плательщиком и 2 позициями → 201, затем GET/DELETE', async () => {
      const createRes = await request(app.getHttpServer())
        .post('/api/orders')
        .send({
          payer: { name: 'ООО «Тест»' },
          items: [
            { clientName: 'Бумага А4', quantity: 5 },
            { clientName: 'Ручки', quantity: 10, unit: 'уп.' },
          ],
        })
        .expect(201);

      const number = createRes.body.number as string;
      createdNumbers.push(number);

      expect(typeof number).toBe('string');
      expect(number).toMatch(/^\d{6}$/);
      expect(createRes.body.processingStatus).toBe('received');
      expect(createRes.body.paymentStatus).toBe('unpaid');
      expect(createRes.body.items).toHaveLength(2);
      expect(createRes.body.items.every((i: { status: string }) => i.status === 'pending')).toBe(
        true,
      );
      expect(createRes.body.totals.pricedKopecks).toBe(0);
      expect(createRes.body.payer.name).toBe('ООО «Тест»');
      expect(createRes.body.payer.inn).toBe('0000000000');
      expect(createRes.body.events.some((e: { type: string }) => e.type === 'created')).toBe(true);

      // GET → 200
      await request(app.getHttpServer()).get(`/api/orders/${number}`).expect(200);

      // DELETE → 204
      await request(app.getHttpServer()).delete(`/api/orders/${number}`).expect(204);
      createdNumbers.splice(createdNumbers.indexOf(number), 1);

      // GET → 404
      await request(app.getHttpServer()).get(`/api/orders/${number}`).expect(404);
    });

    it('missing payer.name → 400', async () => {
      await request(app.getHttpServer())
        .post('/api/orders')
        .send({ payer: {}, items: [] })
        .expect(400);
    });
  });

  describe('DELETE /api/orders/:number', () => {
    it('несуществующий номер → 404', async () => {
      await request(app.getHttpServer()).delete('/api/orders/NOPE000').expect(404);
    });

    it('seed-заявку удалить нельзя → 403, и она остаётся на месте', async () => {
      await request(app.getHttpServer()).delete('/api/orders/853933').expect(403);
      await request(app.getHttpServer()).get('/api/orders/853933').expect(200);
    });
  });

  describe('PATCH force', () => {
    it('недопустимый переход без force → 400, с force → 200 и статус меняется', async () => {
      // Работаем на одноразовой заявке, чтобы не трогать seed-данные.
      const createRes = await request(app.getHttpServer())
        .post('/api/orders')
        .send({ payer: { name: 'ООО «Force»' }, items: [] })
        .expect(201);
      const number = createRes.body.number as string;
      createdNumbers.push(number);

      // Свежая заявка в статусе received. received → paid-подобный скачок:
      // received → ready_to_pay недопустим без force.
      await request(app.getHttpServer())
        .patch(`/api/orders/${number}/status`)
        .send({ processingStatus: 'ready_to_pay' })
        .expect(400);

      const forced = await request(app.getHttpServer())
        .patch(`/api/orders/${number}/status`)
        .send({ processingStatus: 'ready_to_pay', force: true })
        .expect(200);
      expect(forced.body.processingStatus).toBe('ready_to_pay');

      // Чистим.
      await request(app.getHttpServer()).delete(`/api/orders/${number}`).expect(204);
      createdNumbers.splice(createdNumbers.indexOf(number), 1);
    });
  });
});
