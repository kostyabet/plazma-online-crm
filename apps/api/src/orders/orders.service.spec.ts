import { Test, type TestingModule } from '@nestjs/testing';
import { BadRequestException, NotFoundException } from '@nestjs/common';
import { OrdersService } from './orders.service';
import { PrismaService } from '../prisma/prisma.service';
import { UpdateStatusDto } from './dto/update-status.dto';
import type { OrderWithRelations } from './orders.mapper';

/** Мок Prisma: только методы модели order, которые дёргает сервис. */
type PrismaOrderMock = {
  order: {
    findUnique: jest.Mock;
    findMany: jest.Mock;
    update: jest.Mock;
  };
};

const NOW = new Date('2026-01-01T00:00:00.000Z');

/** Фикстура заявки со связями в форме, которую возвращает Prisma. */
function makeOrderEntity(overrides: Partial<OrderWithRelations> = {}): OrderWithRelations {
  return {
    id: 1,
    number: '853933',
    token: 'tok-853933',
    processingStatus: 'offer_ready',
    paymentStatus: 'unpaid',
    currency: 'RUB',
    isSeed: false,
    note: null,
    createdAt: NOW,
    updatedAt: NOW,
    payer: {
      id: 1,
      name: 'ООО Учебный покупатель',
      inn: '7700000000',
      kpp: '770001001',
      address: 'г. Москва',
      email: 'buyer@example.com',
      isFictional: true,
      note: null,
      orderId: 1,
    },
    invoice: null,
    items: [
      {
        id: 1,
        position: 1,
        clientName: 'Товар 1',
        supplierName: 'Поставщик',
        supplierSku: 'SKU-1',
        quantity: 1,
        unit: 'шт',
        unitPriceKopecks: 1630400,
        lineTotalKopecks: 1630400,
        shippingEta: null,
        status: 'matched',
        orderId: 1,
      },
      {
        id: 2,
        position: 2,
        clientName: 'Товар 2',
        supplierName: null,
        supplierSku: null,
        quantity: 1,
        unit: 'шт',
        unitPriceKopecks: null,
        lineTotalKopecks: null,
        shippingEta: null,
        status: 'pending',
        orderId: 1,
      },
    ],
    events: [],
    notifications: [],
    ...overrides,
  };
}

describe('OrdersService (мок Prisma)', () => {
  let service: OrdersService;
  let prisma: PrismaOrderMock;

  beforeEach(async () => {
    prisma = {
      order: {
        findUnique: jest.fn(),
        findMany: jest.fn(),
        update: jest.fn(),
      },
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [OrdersService, { provide: PrismaService, useValue: prisma }],
    }).compile();

    service = module.get(OrdersService);
  });

  describe('findOne', () => {
    it('маппит запись Prisma в DTO с вычисленными totals', async () => {
      prisma.order.findUnique.mockResolvedValue(makeOrderEntity());

      const dto = await service.findOne('853933');

      expect(prisma.order.findUnique).toHaveBeenCalledWith(
        expect.objectContaining({ where: { number: '853933' } }),
      );
      expect(dto.number).toBe('853933');
      expect(dto.processingStatus).toBe('offer_ready');
      expect(dto.paymentStatus).toBe('unpaid');
      expect(dto.payer.name).toBe('ООО Учебный покупатель');
      expect(dto.payer.isFictional).toBe(true);
      expect(dto.items).toHaveLength(2);
      // Только matched-позиция с ценой попадает в сумму.
      expect(dto.totals.pricedKopecks).toBe(1630400);
      expect(dto.totals.pricedCount).toBe(1);
      expect(dto.totals.pendingCount).toBe(1);
      expect(dto.totals.totalCount).toBe(2);
    });

    it('бросает NotFoundException, если заявки нет', async () => {
      prisma.order.findUnique.mockResolvedValue(null);

      await expect(service.findOne('NOPE')).rejects.toBeInstanceOf(NotFoundException);
      expect(prisma.order.update).not.toHaveBeenCalled();
    });
  });

  describe('updateStatus', () => {
    it('бросает BadRequestException при недопустимом переходе', async () => {
      prisma.order.findUnique.mockResolvedValue(makeOrderEntity());
      const dto: UpdateStatusDto = { processingStatus: 'received' };

      await expect(service.updateStatus('853933', dto)).rejects.toBeInstanceOf(BadRequestException);
      expect(prisma.order.update).not.toHaveBeenCalled();
    });

    it('с force:true пропускает валидацию перехода и всё равно обновляет', async () => {
      prisma.order.findUnique
        .mockResolvedValueOnce(makeOrderEntity())
        .mockResolvedValueOnce(makeOrderEntity({ processingStatus: 'received' }));
      prisma.order.update.mockResolvedValue(makeOrderEntity());

      // offer_ready → received обычно запрещён, но force пропускает проверку.
      const dto: UpdateStatusDto = { processingStatus: 'received', force: true };
      const result = await service.updateStatus('853933', dto);

      expect(prisma.order.update).toHaveBeenCalledTimes(1);
      expect(result.processingStatus).toBe('received');
    });

    it('бросает BadRequestException, если не указан ни один статус', async () => {
      prisma.order.findUnique.mockResolvedValue(makeOrderEntity());

      await expect(service.updateStatus('853933', {})).rejects.toBeInstanceOf(BadRequestException);
      expect(prisma.order.update).not.toHaveBeenCalled();
    });

    it('бросает NotFoundException, если заявки нет', async () => {
      prisma.order.findUnique.mockResolvedValue(null);

      await expect(
        service.updateStatus('NOPE', { processingStatus: 'sourcing' }),
      ).rejects.toBeInstanceOf(NotFoundException);
      expect(prisma.order.update).not.toHaveBeenCalled();
    });

    it('при валидном переходе вызывает update и создаёт событие таймлайна', async () => {
      // 1-й findUnique (в updateStatus) — исходное состояние offer_ready;
      // 2-й (в финальном findOne) — уже обновлённое ready_to_pay.
      prisma.order.findUnique
        .mockResolvedValueOnce(makeOrderEntity())
        .mockResolvedValueOnce(makeOrderEntity({ processingStatus: 'ready_to_pay' }));
      prisma.order.update.mockResolvedValue(makeOrderEntity());

      // offer_ready → ready_to_pay допустим.
      await service.updateStatus('853933', { processingStatus: 'ready_to_pay' });

      expect(prisma.order.update).toHaveBeenCalledTimes(1);
      const updateArg = prisma.order.update.mock.calls[0][0];
      expect(updateArg).toMatchObject({
        where: { number: '853933' },
        data: expect.objectContaining({ processingStatus: 'ready_to_pay' }),
      });
      // Событие в таймлайн создаётся через вложенный create.
      expect(updateArg.data.events).toEqual({
        create: [expect.objectContaining({ type: 'status:ready_to_pay' })],
      });
    });
  });

  describe('findAll', () => {
    it('возвращает массив кратких карточек', async () => {
      prisma.order.findMany.mockResolvedValue([makeOrderEntity()]);

      const list = await service.findAll();

      expect(list).toHaveLength(1);
      expect(list[0].number).toBe('853933');
      expect(list[0].pricedKopecks).toBe(1630400);
      expect(list[0].totalCount).toBe(2);
    });
  });
});
