import type { OrderItem, OrderTotals } from './types.js';

/**
 * Считает агрегаты по позициям заявки.
 *
 * Ключевое правило задания: неподобранные (pending) позиции НЕ входят в сумму —
 * у них нет цены, и показывать их как 0 ₽ нельзя (иначе это выглядит как
 * «бесплатный товар» или ошибка). В сумму идут только matched-позиции.
 */
export function computeTotals(items: OrderItem[], currency = 'RUB'): OrderTotals {
  let pricedKopecks = 0;
  let pricedCount = 0;
  let pendingCount = 0;

  for (const item of items) {
    if (item.status === 'matched' && item.lineTotalKopecks != null) {
      pricedKopecks += item.lineTotalKopecks;
      pricedCount += 1;
    } else {
      pendingCount += 1;
    }
  }

  return {
    pricedKopecks,
    pricedCount,
    pendingCount,
    totalCount: items.length,
    currency,
  };
}
