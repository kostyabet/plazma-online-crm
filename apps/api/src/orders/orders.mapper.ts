import type {
  Invoice as PInvoice,
  Notification as PNotification,
  Order as POrder,
  OrderEvent as PEvent,
  OrderItem as PItem,
  Payer as PPayer,
} from '@prisma/client';
import { computeTotals, type Order, type OrderItem, type OrderSummary } from '@plazma/shared';

export type OrderWithRelations = POrder & {
  payer: PPayer | null;
  invoice: PInvoice | null;
  items: PItem[];
  events: PEvent[];
  notifications: PNotification[];
};

function mapItem(item: PItem): OrderItem {
  return {
    id: item.id,
    position: item.position,
    clientName: item.clientName,
    supplierName: item.supplierName,
    supplierSku: item.supplierSku,
    quantity: item.quantity,
    unit: item.unit,
    unitPriceKopecks: item.unitPriceKopecks,
    lineTotalKopecks: item.lineTotalKopecks,
    shippingEta: item.shippingEta,
    status: item.status,
  };
}

/** Prisma-запись → публичный DTO заявки (контракт из @plazma/shared). */
export function toOrderDto(order: OrderWithRelations): Order {
  const items = order.items.map(mapItem);
  const totals = computeTotals(items, order.currency);

  return {
    number: order.number,
    processingStatus: order.processingStatus,
    paymentStatus: order.paymentStatus,
    currency: order.currency,
    isSeed: order.isSeed,
    note: order.note,
    createdAt: order.createdAt.toISOString(),
    updatedAt: order.updatedAt.toISOString(),
    payer: order.payer
      ? {
          name: order.payer.name,
          inn: order.payer.inn,
          kpp: order.payer.kpp,
          address: order.payer.address,
          email: order.payer.email,
          isFictional: order.payer.isFictional,
          note: order.payer.note,
        }
      : {
          name: '',
          inn: '',
          kpp: '',
          address: '',
          email: '',
          isFictional: true,
        },
    invoice: order.invoice
      ? {
          number: order.invoice.number,
          filename: order.invoice.filename,
          url: order.invoice.url,
          isTraining: order.invoice.isTraining,
          note: order.invoice.note,
        }
      : null,
    items,
    events: order.events.map((e) => ({
      id: e.id,
      type: e.type,
      title: e.title,
      createdAt: e.createdAt.toISOString(),
    })),
    notifications: order.notifications.map((n) => ({
      id: n.id,
      channel: n.channel,
      subject: n.subject,
      body: n.body,
      sentAt: n.sentAt.toISOString(),
    })),
    totals,
  };
}

/** Короткая карточка для списка демо-заявок. */
export function toOrderSummary(order: OrderWithRelations): OrderSummary {
  const totals = computeTotals(order.items.map(mapItem), order.currency);
  return {
    number: order.number,
    processingStatus: order.processingStatus,
    paymentStatus: order.paymentStatus,
    pricedKopecks: totals.pricedKopecks,
    pricedCount: totals.pricedCount,
    totalCount: totals.totalCount,
    currency: order.currency,
    isSeed: order.isSeed,
  };
}
