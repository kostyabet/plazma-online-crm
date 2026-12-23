import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { OrderItem } from '@plazma/shared';
import { Badge, Dialog, ImageIcon } from '@/shared/ui';
import { useFormat } from '@/shared/i18n/useFormat';

export function ItemDetailDialog({
  item,
  currency,
  onClose,
}: {
  item: OrderItem | null;
  currency: string;
  onClose: () => void;
}) {
  const { t } = useTranslation();
  const { money } = useFormat();

  // Удерживаем последнюю позицию на время анимации закрытия, чтобы модалка
  // не «опустошалась» (контент не исчезал раньше оболочки).
  const [shown, setShown] = useState<OrderItem | null>(item);
  useEffect(() => {
    if (item) setShown(item);
  }, [item]);

  const data = item ?? shown;
  const pending = data?.status === 'pending';

  return (
    <Dialog open={item != null} onClose={onClose} title={t('items.detailTitle')}>
      {data && (
        <div className="space-y-5">
          {/* Место под фото товара — пока плейсхолдер (статики нет) */}
          <div className="flex aspect-[16/9] w-full items-center justify-center rounded-2xl border border-dashed border-border bg-surface-2/60">
            <div className="flex flex-col items-center gap-1.5 text-muted">
              <ImageIcon width={28} height={28} />
              <span className="text-xs">{t('items.noPhoto')}</span>
            </div>
          </div>

          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-muted">
              {t('items.yourPosition')}
            </p>
            <p className="mt-0.5 text-balance text-base font-semibold">{data.clientName}</p>
          </div>

          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-muted">
              {t('items.supplierMatch')}
            </p>
            {pending ? (
              <div className="mt-1.5">
                <Badge tone="warning" dot>
                  {t('pending.badge')}
                </Badge>
                <p className="mt-1.5 text-sm text-muted">{t('pending.explain')}</p>
              </div>
            ) : (
              <p className="mt-0.5 text-balance text-sm">
                {data.supplierName}
                {data.supplierSku && (
                  <span className="text-muted">
                    {' '}
                    · {t('items.sku')} {data.supplierSku}
                  </span>
                )}
              </p>
            )}
          </div>

          <dl className="grid grid-cols-2 gap-3">
            <Stat label={t('items.qty')} value={`${data.quantity} ${data.unit}`} />
            <Stat
              label={t('items.unitPrice')}
              value={
                pending || data.unitPriceKopecks == null
                  ? t('pending.priceTbd')
                  : money(data.unitPriceKopecks, currency)
              }
            />
            <Stat
              label={t('items.lineTotal')}
              value={
                pending || data.lineTotalKopecks == null
                  ? t('pending.notInTotal')
                  : money(data.lineTotalKopecks, currency)
              }
            />
            <Stat label={t('items.shipping')} value={data.shippingEta ?? '—'} />
          </dl>
        </div>
      )}
    </Dialog>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl bg-surface-2/60 px-4 py-3">
      <dt className="text-xs text-muted">{label}</dt>
      <dd className="mt-0.5 text-balance text-sm font-semibold tabular-nums">{value}</dd>
    </div>
  );
}
