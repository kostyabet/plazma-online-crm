import { computeTotals } from '@plazma/shared';
import type { OrderItem } from '@plazma/shared';

/**
 * Утилита-фабрика позиции заявки. По умолчанию — matched-позиция с ценой.
 */
function makeItem(overrides: Partial<OrderItem> = {}): OrderItem {
  const defaults: OrderItem = {
    id: 1,
    position: 1,
    clientName: 'Товар',
    supplierName: 'Поставщик',
    supplierSku: 'SKU-1',
    quantity: 1,
    unit: 'шт',
    unitPriceKopecks: 10000,
    lineTotalKopecks: 10000,
    shippingEta: null,
    status: 'matched',
  };
  // Spread overrides last — явный null (например, lineTotalKopecks) сохраняется.
  return { ...defaults, ...overrides };
}

/** Девять подобранных строк заявки 853933 (копейки). Сумма = 13 178 600. */
const ORDER_853933_LINE_TOTALS = [
  1630400, 2896000, 492000, 455000, 588000, 371000, 152000, 4870000, 1724200,
];

describe('computeTotals', () => {
  it('исключает pending-позиции из суммы', () => {
    const items: OrderItem[] = [
      makeItem({ id: 1, status: 'matched', lineTotalKopecks: 100000 }),
      makeItem({
        id: 2,
        status: 'pending',
        supplierName: null,
        unitPriceKopecks: null,
        lineTotalKopecks: null,
      }),
    ];

    const totals = computeTotals(items);

    expect(totals.pricedKopecks).toBe(100000);
    expect(totals.pricedCount).toBe(1);
    expect(totals.pendingCount).toBe(1);
    expect(totals.totalCount).toBe(2);
  });

  it('matched-набор заявки 853933 суммируется в 13 178 600 копеек', () => {
    const matched: OrderItem[] = ORDER_853933_LINE_TOTALS.map((lineTotal, i) =>
      makeItem({ id: i + 1, position: i + 1, lineTotalKopecks: lineTotal }),
    );
    const pending = makeItem({
      id: 10,
      position: 10,
      status: 'pending',
      supplierName: null,
      unitPriceKopecks: null,
      lineTotalKopecks: null,
    });

    const totals = computeTotals([...matched, pending], 'RUB');

    expect(totals.pricedKopecks).toBe(13178600);
    expect(totals.pricedCount).toBe(9);
    expect(totals.pendingCount).toBe(1);
    expect(totals.totalCount).toBe(10);
    expect(totals.currency).toBe('RUB');
  });

  it('matched-позиция с lineTotalKopecks === null считается pending (без цены)', () => {
    const items: OrderItem[] = [makeItem({ id: 1, status: 'matched', lineTotalKopecks: null })];

    const totals = computeTotals(items);

    expect(totals.pricedKopecks).toBe(0);
    expect(totals.pricedCount).toBe(0);
    expect(totals.pendingCount).toBe(1);
    expect(totals.totalCount).toBe(1);
  });

  it('пустой массив → нули', () => {
    const totals = computeTotals([]);

    expect(totals.pricedKopecks).toBe(0);
    expect(totals.pricedCount).toBe(0);
    expect(totals.pendingCount).toBe(0);
    expect(totals.totalCount).toBe(0);
  });
});
