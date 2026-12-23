import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PaymentStatus, ProcessingStatus } from '@prisma/client';
import { canTransition, type Order, type OrderSummary } from '@plazma/shared';
import { PrismaService } from '../prisma/prisma.service';
import { UpdateStatusDto } from './dto/update-status.dto';
import { CreateOrderDto } from './dto/create-order.dto';
import { toOrderDto, toOrderSummary, type OrderWithRelations } from './orders.mapper';

const INCLUDE_RELATIONS = {
  payer: true,
  invoice: true,
  items: { orderBy: { position: 'asc' } },
  events: { orderBy: { createdAt: 'asc' } },
  notifications: { orderBy: { sentAt: 'asc' } },
} as const;

/** Человекочитаемые заголовки событий для таймлайна (RU). */
const PROCESSING_EVENT_TITLE: Record<ProcessingStatus, string> = {
  received: 'Заявка принята в обработку',
  sourcing: 'Начат подбор товаров поставщиков',
  offer_ready: 'Предложение подготовлено, счёт доступен',
  ready_to_pay: 'Все позиции подобраны — заявка готова к оплате',
  awaiting_clarification: 'Требуется уточнение от покупателя',
};

const PAYMENT_EVENT_TITLE: Record<PaymentStatus, string> = {
  unpaid: 'Ожидается оплата',
  partially_paid: 'Получена частичная оплата',
  paid: 'Оплата получена в полном объёме',
};

@Injectable()
export class OrdersService {
  constructor(private readonly prisma: PrismaService) {}

  /** Внутренний метод: заявка со связями или 404. */
  async getEntityByNumber(number: string): Promise<OrderWithRelations> {
    const order = await this.prisma.order.findUnique({
      where: { number },
      include: INCLUDE_RELATIONS,
    });
    if (!order) {
      throw new NotFoundException(`Заявка №${number} не найдена`);
    }
    return order as OrderWithRelations;
  }

  async findAll(): Promise<OrderSummary[]> {
    const orders = await this.prisma.order.findMany({
      include: INCLUDE_RELATIONS,
      orderBy: { createdAt: 'desc' },
    });
    return (orders as OrderWithRelations[]).map(toOrderSummary);
  }

  async findOne(number: string): Promise<Order> {
    return toOrderDto(await this.getEntityByNumber(number));
  }

  /** Генерирует уникальный 6-значный номер заявки, не совпадающий с существующими. */
  private async generateUniqueNumber(): Promise<string> {
    for (let attempt = 0; attempt < 50; attempt += 1) {
      const candidate = String(Math.floor(100000 + Math.random() * 900000));
      const existing = await this.prisma.order.findUnique({ where: { number: candidate } });
      if (!existing) {
        return candidate;
      }
    }
    throw new BadRequestException('Не удалось сгенерировать уникальный номер заявки');
  }

  /**
   * Создаёт заявку с плательщиком, позициями (как pending без поставщика/цены)
   * и начальным событием таймлайна. Возвращает полный DTO.
   */
  async create(dto: CreateOrderDto): Promise<Order> {
    const number = dto.number ?? (await this.generateUniqueNumber());

    const existing = await this.prisma.order.findUnique({ where: { number } });
    if (existing) {
      throw new BadRequestException(`Заявка №${number} уже существует`);
    }

    const payer = dto.payer;
    const items = dto.items ?? [];

    await this.prisma.order.create({
      data: {
        number,
        currency: 'RUB',
        processingStatus: dto.processingStatus ?? ProcessingStatus.received,
        paymentStatus: dto.paymentStatus ?? PaymentStatus.unpaid,
        payer: {
          create: {
            name: payer.name,
            inn: payer.inn ?? '0000000000',
            kpp: payer.kpp ?? '000000000',
            address: payer.address ?? '—',
            email: payer.email ?? '—',
            isFictional: true,
          },
        },
        items: {
          create: items.map((item, index) => ({
            position: index + 1,
            clientName: item.clientName,
            quantity: item.quantity,
            unit: item.unit ?? 'шт.',
            status: 'pending' as const,
          })),
        },
        events: {
          create: [{ type: 'created', title: 'Заявка создана' }],
        },
      },
    });

    return this.findOne(number);
  }

  /** Удаляет заявку по номеру (каскадно). 404, если не найдена. */
  async remove(number: string): Promise<void> {
    const order = await this.getEntityByNumber(number);
    if (order.isSeed) {
      throw new ForbiddenException('Демо-заявку из seed удалить нельзя');
    }
    await this.prisma.order.delete({ where: { number } });
  }

  /**
   * Demo-эндпоинт смены статуса. Проверяет допустимость перехода статуса
   * обработки, логирует событие в таймлайн и возвращает обновлённую заявку.
   */
  async updateStatus(number: string, dto: UpdateStatusDto): Promise<Order> {
    const order = await this.getEntityByNumber(number);

    if (!dto.processingStatus && !dto.paymentStatus) {
      throw new BadRequestException('Не указан ни один статус для изменения');
    }

    if (
      !dto.force &&
      dto.processingStatus &&
      dto.processingStatus !== order.processingStatus &&
      !canTransition(order.processingStatus, dto.processingStatus)
    ) {
      throw new BadRequestException(
        `Недопустимый переход: ${order.processingStatus} → ${dto.processingStatus}`,
      );
    }

    const events: { type: string; title: string }[] = [];
    if (dto.processingStatus && dto.processingStatus !== order.processingStatus) {
      events.push({
        type: `status:${dto.processingStatus}`,
        title: PROCESSING_EVENT_TITLE[dto.processingStatus],
      });
    }
    if (dto.paymentStatus && dto.paymentStatus !== order.paymentStatus) {
      events.push({
        type: `payment:${dto.paymentStatus}`,
        title: PAYMENT_EVENT_TITLE[dto.paymentStatus],
      });
    }

    await this.prisma.order.update({
      where: { number },
      data: {
        processingStatus: dto.processingStatus ?? undefined,
        paymentStatus: dto.paymentStatus ?? undefined,
        events: events.length ? { create: events } : undefined,
      },
    });

    return this.findOne(number);
  }
}
