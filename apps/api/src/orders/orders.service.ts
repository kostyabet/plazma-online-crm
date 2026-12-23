import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PaymentStatus, ProcessingStatus } from '@prisma/client';
import { canTransition, type Order, type OrderSummary } from '@plazma/shared';
import { PrismaService } from '../prisma/prisma.service';
import { UpdateStatusDto } from './dto/update-status.dto';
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
