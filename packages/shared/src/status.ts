import type { PaymentStatus, ProcessingStatus } from './types.js';

/** Основная линейная цепочка этапов обработки (для степпера и прогресса). */
export const PROCESSING_FLOW: ProcessingStatus[] = [
  'received',
  'sourcing',
  'offer_ready',
  'ready_to_pay',
];

export const PROCESSING_STATUSES: ProcessingStatus[] = [
  ...PROCESSING_FLOW,
  'awaiting_clarification',
];

export const PAYMENT_STATUSES: PaymentStatus[] = ['unpaid', 'partially_paid', 'paid'];

/**
 * Разрешённые переходы статуса обработки.
 *
 * `awaiting_clarification` — боковая ветка: в неё можно уйти с любого рабочего
 * этапа (нужна реакция покупателя) и вернуться обратно к подбору/предложению.
 * Для demo-переключателя переходы намеренно гибкие, но невалидные комбинации
 * (например, в несуществующий статус) всё равно отсекаются DTO-валидацией.
 */
export const ALLOWED_TRANSITIONS: Record<ProcessingStatus, ProcessingStatus[]> = {
  received: ['sourcing', 'awaiting_clarification'],
  sourcing: ['offer_ready', 'ready_to_pay', 'awaiting_clarification'],
  offer_ready: ['sourcing', 'ready_to_pay', 'awaiting_clarification'],
  ready_to_pay: ['offer_ready', 'awaiting_clarification'],
  awaiting_clarification: ['sourcing', 'offer_ready', 'ready_to_pay'],
};

export function canTransition(from: ProcessingStatus, to: ProcessingStatus): boolean {
  if (from === to) return true;
  return ALLOWED_TRANSITIONS[from].includes(to);
}

/** Индекс этапа в линейной цепочке (для подсветки «пройдено/текущий/дальше»). */
export function processingStepIndex(status: ProcessingStatus): number {
  const idx = PROCESSING_FLOW.indexOf(status);
  return idx; // -1 для awaiting_clarification (боковая ветка)
}

/** Доступен ли счёт к скачиванию на этом этапе обработки. */
export function isInvoiceAvailable(status: ProcessingStatus): boolean {
  return status === 'offer_ready' || status === 'ready_to_pay';
}

/** Требуется ли действие покупателя прямо сейчас. */
export function requiresBuyerAction(
  processing: ProcessingStatus,
  payment: PaymentStatus,
): boolean {
  if (processing === 'awaiting_clarification') return true;
  if (processing === 'ready_to_pay' && payment !== 'paid') return true;
  return false;
}
