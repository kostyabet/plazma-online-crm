/**
 * Доменные типы кабинета покупателя. Используются и фронтендом, и бэкендом,
 * чтобы контракт API был единым и типобезопасным.
 */

/** Статус обработки заявки торговой компанией (НЕ статус оплаты). */
export type ProcessingStatus =
  | 'received' // Принята в обработку
  | 'sourcing' // Идёт подбор товаров
  | 'offer_ready' // Предложение подготовлено (подобрано не всё)
  | 'ready_to_pay' // Готово к оплате (всё подобрано, счёт доступен)
  | 'awaiting_clarification'; // Ожидает уточнения от покупателя

/** Статус оплаты — отдельная независимая ось. */
export type PaymentStatus = 'unpaid' | 'partially_paid' | 'paid';

/** Статус конкретной позиции заявки. */
export type ItemStatus = 'matched' | 'pending';

/** Канал уведомления покупателю (мок). */
export type NotificationChannel = 'email' | 'sms';

export interface Payer {
  name: string;
  inn: string;
  kpp: string;
  address: string;
  email: string;
  isFictional: boolean;
  note?: string | null;
}

export interface OrderItem {
  id: number;
  /** Порядковый номер строки в заявке (1..N). */
  position: number;
  /** Исходное наименование из заявки клиента. */
  clientName: string;
  /** Подобранный товар поставщика (null — пока не подобран). */
  supplierName: string | null;
  supplierSku: string | null;
  quantity: number;
  unit: string;
  /** Цена за единицу в копейках (null у неподобранной позиции). */
  unitPriceKopecks: number | null;
  /** Сумма по строке в копейках (null у неподобранной позиции). */
  lineTotalKopecks: number | null;
  /** Срок отгрузки, если известен. */
  shippingEta: string | null;
  status: ItemStatus;
}

export interface Invoice {
  number: string;
  filename: string;
  /** Относительный путь/URL к файлу-счёту (для справки). */
  url: string;
  isTraining: boolean;
  note?: string | null;
}

export interface OrderEvent {
  id: number;
  /** Технический тип события (для иконки/логики). */
  type: string;
  /** Человекочитаемый заголовок (RU). */
  title: string;
  createdAt: string;
}

export interface Notification {
  id: number;
  channel: NotificationChannel;
  subject: string;
  body: string;
  sentAt: string;
}

/** Агрегаты по суммам — считаются на бэкенде, отдаются клиенту готовыми. */
export interface OrderTotals {
  /** Сумма по подобранным (matched) позициям, копейки. */
  pricedKopecks: number;
  /** Кол-во подобранных позиций. */
  pricedCount: number;
  /** Кол-во позиций, ожидающих подбора. */
  pendingCount: number;
  /** Всего позиций в заявке. */
  totalCount: number;
  currency: string;
}

export interface Order {
  number: string;
  processingStatus: ProcessingStatus;
  paymentStatus: PaymentStatus;
  currency: string;
  /** Демо-заявка из seed (защищена от удаления). */
  isSeed: boolean;
  note?: string | null;
  createdAt: string;
  updatedAt: string;
  payer: Payer;
  invoice: Invoice | null;
  items: OrderItem[];
  events: OrderEvent[];
  notifications: Notification[];
  totals: OrderTotals;
}

/** Краткая карточка заявки для списка демо-заявок. */
export interface OrderSummary {
  number: string;
  processingStatus: ProcessingStatus;
  paymentStatus: PaymentStatus;
  pricedKopecks: number;
  pricedCount: number;
  totalCount: number;
  currency: string;
  /** Демо-заявка из seed (защищена от удаления). */
  isSeed: boolean;
}
