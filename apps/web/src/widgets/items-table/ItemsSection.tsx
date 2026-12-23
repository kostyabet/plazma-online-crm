import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { Order, OrderItem } from '@plazma/shared';
import { Badge, Card, CardHeader, CardTitle } from '@/shared/ui';
import { useFormat } from '@/shared/i18n/useFormat';
import { cn } from '@/shared/lib/cn';
import { ItemDetailDialog } from './ItemDetailDialog';

export function ItemsSection({ order }: { order: Order }) {
  const { t } = useTranslation();
  const [selected, setSelected] = useState<OrderItem | null>(null);

  return (
    <Card>
      <CardHeader className="flex flex-col gap-1 pb-4 sm:flex-row sm:items-center sm:justify-between">
        <CardTitle>{t('items.title')}</CardTitle>
        <Badge tone="neutral">
          {t('items.subtitle', {
            priced: order.totals.pricedCount,
            total: order.totals.totalCount,
          })}
        </Badge>
      </CardHeader>

      {/* Десктоп: таблица; обёртка со своим скроллом, чтобы body не скроллился */}
      <div className="hidden overflow-x-auto px-2 pb-2 md:block">
        <table className="w-full border-separate border-spacing-y-1 text-sm">
          <thead>
            <tr className="text-left text-xs text-muted">
              <th className="px-3 py-2 font-medium">{t('items.position')}</th>
              <th className="px-3 py-2 font-medium">{t('items.yourPosition')}</th>
              <th className="px-3 py-2 text-right font-medium">{t('items.qty')}</th>
              <th className="px-3 py-2 text-right font-medium">{t('items.unitPrice')}</th>
              <th className="px-3 py-2 text-right font-medium">{t('items.lineTotal')}</th>
            </tr>
          </thead>
          <tbody>
            {order.items.map((item) => (
              <ItemRow
                key={item.id}
                item={item}
                currency={order.currency}
                onClick={() => setSelected(item)}
              />
            ))}
          </tbody>
        </table>
      </div>

      {/* Мобайл: карточки */}
      <div className="flex flex-col gap-3 p-4 pt-0 md:hidden">
        {order.items.map((item) => (
          <ItemCard
            key={item.id}
            item={item}
            currency={order.currency}
            onClick={() => setSelected(item)}
          />
        ))}
      </div>

      <ItemDetailDialog
        item={selected}
        currency={order.currency}
        onClose={() => setSelected(null)}
      />
    </Card>
  );
}

/** Строка таблицы (десктоп). */
function ItemRow({
  item,
  currency,
  onClick,
}: {
  item: OrderItem;
  currency: string;
  onClick: () => void;
}) {
  const { t } = useTranslation();
  const { money } = useFormat();
  const pending = item.status === 'pending';

  return (
    <tr
      onClick={onClick}
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onClick();
        }
      }}
      className={cn(
        'group cursor-pointer align-top [&>td]:transition-colors',
        pending
          ? '[&>td]:border-dashed [&>td]:border-warning/40 [&>td]:bg-warning/[0.06] hover:[&>td]:bg-warning/[0.14]'
          : '[&>td]:bg-surface-2/40 hover:[&>td]:bg-surface-2',
        '[&>td]:border-y [&>td]:border-transparent [&>td:first-child]:rounded-l-2xl [&>td:first-child]:border-l [&>td:last-child]:rounded-r-2xl [&>td:last-child]:border-r',
      )}
    >
      <td className="px-3 py-3 text-xs text-muted">{item.position}</td>
      <td className="px-3 py-3">
        <div className="max-w-md">
          <p className="text-balance font-medium">{item.clientName}</p>
          <div className="mt-1.5">
            {pending ? (
              <Badge tone="warning" dot>
                {t('pending.badge')}
              </Badge>
            ) : (
              <p className="flex items-start gap-1.5 text-xs text-muted">
                <span className="mt-px text-accent">→</span>
                <span className="text-balance">
                  {item.supplierName}
                  {item.supplierSku && (
                    <span className="text-muted">
                      {' '}
                      · {t('items.sku')} {item.supplierSku}
                    </span>
                  )}
                </span>
              </p>
            )}
            {item.shippingEta && (
              <p className="mt-1 text-xs text-muted">
                {t('items.shipping')}: {item.shippingEta}
              </p>
            )}
          </div>
        </div>
      </td>
      <td className="whitespace-nowrap px-3 py-3 text-right tabular-nums">
        {item.quantity} {item.unit}
      </td>
      <td className="whitespace-nowrap px-3 py-3 text-right tabular-nums">
        {pending || item.unitPriceKopecks == null ? (
          <span className="text-xs text-muted">{t('pending.priceTbd')}</span>
        ) : (
          money(item.unitPriceKopecks, currency)
        )}
      </td>
      <td className="whitespace-nowrap px-3 py-3 text-right font-semibold tabular-nums">
        {pending || item.lineTotalKopecks == null ? (
          <span className="text-xs font-normal text-muted">{t('pending.notInTotal')}</span>
        ) : (
          money(item.lineTotalKopecks, currency)
        )}
      </td>
    </tr>
  );
}

/** Карточка позиции (мобайл). */
function ItemCard({
  item,
  currency,
  onClick,
}: {
  item: OrderItem;
  currency: string;
  onClick: () => void;
}) {
  const { t } = useTranslation();
  const { money } = useFormat();
  const pending = item.status === 'pending';

  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'w-full rounded-2xl border p-4 text-left transition-colors',
        pending
          ? 'border-dashed border-warning/40 bg-warning/[0.06]'
          : 'border-border bg-surface-2/40 hover:border-accent/40',
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs text-muted">
            {t('items.position')} {item.position}
          </p>
          <p className="mt-0.5 text-balance font-medium">{item.clientName}</p>
        </div>
        <span className="shrink-0 whitespace-nowrap text-right text-sm font-semibold tabular-nums">
          {item.quantity} {item.unit}
        </span>
      </div>

      <div className="mt-2.5 rounded-xl bg-surface p-2.5">
        {pending ? (
          <Badge tone="warning" dot>
            {t('pending.badge')}
          </Badge>
        ) : (
          <p className="flex items-start gap-1.5 text-sm">
            <span className="mt-px text-accent">→</span>
            <span className="text-balance">
              {item.supplierName}
              {item.supplierSku && (
                <span className="text-xs text-muted">
                  {' '}
                  · {t('items.sku')} {item.supplierSku}
                </span>
              )}
            </span>
          </p>
        )}
      </div>

      <div className="mt-3 flex items-end justify-between">
        <div className="text-xs text-muted">
          <p>
            {t('items.unitPrice')}:{' '}
            {pending || item.unitPriceKopecks == null
              ? t('pending.priceTbd')
              : money(item.unitPriceKopecks, currency)}
          </p>
        </div>
        <div className="text-right">
          {pending || item.lineTotalKopecks == null ? (
            <span className="text-xs text-muted">{t('pending.notInTotal')}</span>
          ) : (
            <span className="text-base font-semibold tabular-nums">
              {money(item.lineTotalKopecks, currency)}
            </span>
          )}
        </div>
      </div>
    </button>
  );
}
