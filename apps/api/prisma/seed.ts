/**
 * Seed БД демо-данными кабинета покупателя.
 *
 * Главная заявка №853933 грузится из учебного файла materials/order.json
 * (9 подобранных позиций + 1 ожидающая, итог 131 786 ₽). Дополнительно создаётся
 * несколько демо-заявок в разных статусах, чтобы на демо было видно, как меняется
 * интерфейс на каждом этапе обработки.
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import {
  PrismaClient,
  ProcessingStatus,
  PaymentStatus,
  ItemStatus,
  NotificationChannel,
} from '@prisma/client';

const prisma = new PrismaClient();

const MATERIALS_DIR = process.env.MATERIALS_DIR ?? join(__dirname, '..', '..', '..', 'materials');

interface RawItem {
  id: number;
  clientName: string;
  supplierName: string | null;
  supplierSku: string | null;
  quantity: number;
  unit: string;
  unitPriceKopecks: number | null;
  lineTotalKopecks: number | null;
  shippingEta: string | null;
  status: 'matched' | 'pending';
}

interface RawOrder {
  number: string;
  items: RawItem[];
  payer: {
    name: string;
    inn: string;
    kpp: string;
    address: string;
    email: string;
    isFictional?: boolean;
    note?: string;
  };
  invoice: { number: string; filename: string; url: string; note?: string };
}

/** Относительное время от «сейчас» в прошлом, для правдоподобного таймлайна. */
function hoursAgo(hours: number): Date {
  return new Date(Date.now() - hours * 60 * 60 * 1000);
}

type ItemInput = {
  position: number;
  clientName: string;
  supplierName: string | null;
  supplierSku: string | null;
  quantity: number;
  unit: string;
  unitPriceKopecks: number | null;
  lineTotalKopecks: number | null;
  shippingEta: string | null;
  status: ItemStatus;
};

async function createOrder(input: {
  number: string;
  token: string;
  processingStatus: ProcessingStatus;
  paymentStatus: PaymentStatus;
  note?: string;
  payer: RawOrder['payer'];
  invoice: RawOrder['invoice'] | null;
  items: ItemInput[];
  events: { type: string; title: string; createdAt: Date }[];
  notifications: {
    channel: NotificationChannel;
    subject: string;
    body: string;
    sentAt: Date;
  }[];
}) {
  await prisma.order.create({
    data: {
      number: input.number,
      token: input.token,
      isSeed: true,
      processingStatus: input.processingStatus,
      paymentStatus: input.paymentStatus,
      note: input.note,
      payer: {
        create: {
          name: input.payer.name,
          inn: input.payer.inn,
          kpp: input.payer.kpp,
          address: input.payer.address,
          email: input.payer.email,
          isFictional: input.payer.isFictional ?? true,
          note: input.payer.note,
        },
      },
      invoice: input.invoice
        ? {
            create: {
              number: input.invoice.number,
              filename: input.invoice.filename,
              url: input.invoice.url,
              isTraining: true,
              note: input.invoice.note,
            },
          }
        : undefined,
      items: { create: input.items },
      events: { create: input.events },
      notifications: { create: input.notifications },
    },
  });
}

async function main() {
  // Полная переинициализация — seed идемпотентен.
  await prisma.order.deleteMany();

  // --- Главная заявка №853933 из учебных материалов ---
  const raw = JSON.parse(readFileSync(join(MATERIALS_DIR, 'order.json'), 'utf-8')) as RawOrder;

  const mainItems: ItemInput[] = raw.items.map((it) => ({
    position: it.id,
    clientName: it.clientName,
    supplierName: it.supplierName,
    supplierSku: it.supplierSku,
    quantity: it.quantity,
    unit: it.unit,
    unitPriceKopecks: it.unitPriceKopecks,
    lineTotalKopecks: it.lineTotalKopecks,
    shippingEta: it.shippingEta,
    status: it.status === 'pending' ? ItemStatus.pending : ItemStatus.matched,
  }));

  await createOrder({
    number: raw.number,
    token: 'demo-853933',
    // 9 из 10 подобрано, 1 ждёт подбора → «Предложение подготовлено».
    processingStatus: ProcessingStatus.offer_ready,
    paymentStatus: PaymentStatus.unpaid,
    note: raw.payer.note,
    payer: raw.payer,
    invoice: raw.invoice,
    items: mainItems,
    events: [
      { type: 'created', title: 'Заявка получена и принята в обработку', createdAt: hoursAgo(52) },
      {
        type: 'sourcing',
        title: 'Менеджер начал подбор товаров поставщиков',
        createdAt: hoursAgo(40),
      },
      { type: 'matched', title: 'Подобрано 9 из 10 позиций', createdAt: hoursAgo(8) },
      {
        type: 'offer',
        title: 'Предложение подготовлено, счёт доступен для скачивания',
        createdAt: hoursAgo(6),
      },
    ],
    notifications: [
      {
        channel: NotificationChannel.email,
        subject: 'Заявка №853933 принята в обработку',
        body: 'Мы получили вашу заявку на 10 позиций и начали подбор товаров.',
        sentAt: hoursAgo(52),
      },
      {
        channel: NotificationChannel.email,
        subject: 'По заявке №853933 готово предложение',
        body: 'Подобрано 9 из 10 позиций. Счёт доступен в кабинете. По 1 позиции уточняем наличие.',
        sentAt: hoursAgo(6),
      },
    ],
  });

  // Базовый плательщик для демо-заявок (учебные реквизиты).
  const demoPayer = raw.payer;

  // --- Демо-заявка: только начали подбор (sourcing) ---
  await createOrder({
    number: '853940',
    token: 'demo-853940',
    processingStatus: ProcessingStatus.sourcing,
    paymentStatus: PaymentStatus.unpaid,
    payer: demoPayer,
    invoice: null,
    items: [
      {
        position: 1,
        clientName: 'Труба НПВХ SN4 Ду160, 3 м',
        supplierName: null,
        supplierSku: null,
        quantity: 20,
        unit: 'шт.',
        unitPriceKopecks: null,
        lineTotalKopecks: null,
        shippingEta: null,
        status: ItemStatus.pending,
      },
      {
        position: 2,
        clientName: 'Отвод DN160 45°',
        supplierName: null,
        supplierSku: null,
        quantity: 15,
        unit: 'шт.',
        unitPriceKopecks: null,
        lineTotalKopecks: null,
        shippingEta: null,
        status: ItemStatus.pending,
      },
      {
        position: 3,
        clientName: 'Муфта DN160',
        supplierName: 'Муфта ПВХ соединительная для наружной канализации DN160',
        supplierSku: 'DEMO-106',
        quantity: 25,
        unit: 'шт.',
        unitPriceKopecks: 38500,
        lineTotalKopecks: 962500,
        shippingEta: '2-3 рабочих дня после оплаты',
        status: ItemStatus.matched,
      },
    ],
    events: [
      { type: 'created', title: 'Заявка получена и принята в обработку', createdAt: hoursAgo(5) },
      {
        type: 'sourcing',
        title: 'Менеджер начал подбор товаров поставщиков',
        createdAt: hoursAgo(3),
      },
    ],
    notifications: [
      {
        channel: NotificationChannel.email,
        subject: 'Заявка №853940 принята в обработку',
        body: 'Мы получили вашу заявку и подбираем товары. Предложение придёт в ближайшее время.',
        sentAt: hoursAgo(5),
      },
    ],
  });

  // --- Демо-заявка: всё подобрано, оплачено (ready_to_pay + paid) ---
  await createOrder({
    number: '853777',
    token: 'demo-853777',
    processingStatus: ProcessingStatus.ready_to_pay,
    paymentStatus: PaymentStatus.paid,
    payer: demoPayer,
    invoice: {
      number: 'DEMO-853777',
      filename: 'invoice-demo.pdf',
      url: '/materials/invoice-demo.pdf',
      note: 'Учебный счёт. Не для реальных платежей.',
    },
    items: [
      {
        position: 1,
        clientName: 'Труба НПВХ SN4 Ду110, 2 м',
        supplierName: 'Труба ПВХ для наружной канализации DN110 SN4, 2000 мм',
        supplierSku: 'DEMO-201',
        quantity: 40,
        unit: 'шт.',
        unitPriceKopecks: 90500,
        lineTotalKopecks: 3620000,
        shippingEta: 'Отгружено',
        status: ItemStatus.matched,
      },
      {
        position: 2,
        clientName: 'Отвод DN110 45°',
        supplierName: 'Отвод ПВХ для наружной канализации DN110, 45°',
        supplierSku: 'DEMO-202',
        quantity: 30,
        unit: 'шт.',
        unitPriceKopecks: 41000,
        lineTotalKopecks: 1230000,
        shippingEta: 'Отгружено',
        status: ItemStatus.matched,
      },
      {
        position: 3,
        clientName: 'Заглушка DN110',
        supplierName: 'Заглушка ПВХ для наружной канализации DN110',
        supplierSku: 'DEMO-203',
        quantity: 20,
        unit: 'шт.',
        unitPriceKopecks: 19000,
        lineTotalKopecks: 380000,
        shippingEta: 'Отгружено',
        status: ItemStatus.matched,
      },
    ],
    events: [
      { type: 'created', title: 'Заявка получена и принята в обработку', createdAt: hoursAgo(120) },
      {
        type: 'sourcing',
        title: 'Менеджер начал подбор товаров поставщиков',
        createdAt: hoursAgo(110),
      },
      { type: 'offer', title: 'Предложение подготовлено, счёт выставлен', createdAt: hoursAgo(90) },
      {
        type: 'ready',
        title: 'Все позиции подобраны — заявка готова к оплате',
        createdAt: hoursAgo(88),
      },
      { type: 'paid', title: 'Оплата получена, заказ передан в отгрузку', createdAt: hoursAgo(20) },
    ],
    notifications: [
      {
        channel: NotificationChannel.email,
        subject: 'Счёт по заявке №853777 выставлен',
        body: 'Все позиции подобраны. Счёт на 52 300 ₽ доступен в кабинете.',
        sentAt: hoursAgo(90),
      },
      {
        channel: NotificationChannel.sms,
        subject: 'Оплата получена',
        body: 'Спасибо! Оплата по заявке №853777 получена, товар готовится к отгрузке.',
        sentAt: hoursAgo(20),
      },
    ],
  });

  // --- Демо-заявка: нужна реакция покупателя (awaiting_clarification) ---
  await createOrder({
    number: '853888',
    token: 'demo-853888',
    processingStatus: ProcessingStatus.awaiting_clarification,
    paymentStatus: PaymentStatus.unpaid,
    note: 'По позиции 2 поставщик предлагает аналог другого бренда — нужно подтверждение покупателя.',
    payer: demoPayer,
    invoice: null,
    items: [
      {
        position: 1,
        clientName: 'Труба DN160, 3 м',
        supplierName: 'Труба ПВХ для наружной канализации DN160 SN4, 3000 мм',
        supplierSku: 'DEMO-301',
        quantity: 10,
        unit: 'шт.',
        unitPriceKopecks: 487000,
        lineTotalKopecks: 4870000,
        shippingEta: '5-7 рабочих дней после оплаты',
        status: ItemStatus.matched,
      },
      {
        position: 2,
        clientName: 'Клапан обратный DN110 (бренд X)',
        supplierName: null,
        supplierSku: null,
        quantity: 4,
        unit: 'шт.',
        unitPriceKopecks: null,
        lineTotalKopecks: null,
        shippingEta: null,
        status: ItemStatus.pending,
      },
    ],
    events: [
      { type: 'created', title: 'Заявка получена и принята в обработку', createdAt: hoursAgo(30) },
      {
        type: 'sourcing',
        title: 'Менеджер начал подбор товаров поставщиков',
        createdAt: hoursAgo(26),
      },
      {
        type: 'clarification',
        title: 'Требуется уточнение по позиции «Клапан обратный DN110»',
        createdAt: hoursAgo(4),
      },
    ],
    notifications: [
      {
        channel: NotificationChannel.email,
        subject: 'По заявке №853888 нужно ваше решение',
        body: 'Заявленный бренд клапана недоступен. Предлагаем аналог. Подтвердите замену в кабинете.',
        sentAt: hoursAgo(4),
      },
    ],
  });

  const count = await prisma.order.count();

  console.log(`Seed завершён: создано заявок — ${count}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
