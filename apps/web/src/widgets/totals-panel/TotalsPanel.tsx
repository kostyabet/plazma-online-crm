import { useTranslation } from 'react-i18next';
import type { Order } from '@plazma/shared';
import { Card, InfoIcon, Tooltip } from '@/shared/ui';
import { useFormat } from '@/shared/i18n/useFormat';

export function TotalsPanel({ order }: { order: Order }) {
  const { t } = useTranslation();
  const { money } = useFormat();
  const { totals } = order;
  const hasPending = totals.pendingCount > 0;

  return (
    <Card className="p-5 sm:p-6">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-1.5">
            <p className="text-sm text-muted">{t('totals.subtotal')}</p>
            <Tooltip content={t('totals.note')}>
              <InfoIcon width={15} height={15} className="text-muted" />
            </Tooltip>
          </div>
          <p className="mt-1 text-3xl font-bold tracking-tight tabular-nums">
            {money(totals.pricedKopecks, totals.currency)}
          </p>
          {hasPending && (
            <p className="mt-1 text-xs font-medium uppercase tracking-wide text-warning">
              ≈ {t('totals.preliminary')}
            </p>
          )}
        </div>
        <div className="shrink-0 rounded-2xl bg-surface-2 px-4 py-3 text-center">
          <p className="text-2xl font-bold tabular-nums">{totals.pricedCount}</p>
          <p className="text-xs text-muted">{t('totals.pricedCount')}</p>
        </div>
      </div>

      {hasPending && (
        <div className="mt-4 flex items-start gap-2.5 rounded-2xl border border-dashed border-warning/40 bg-warning/[0.06] px-4 py-3">
          <InfoIcon width={18} height={18} className="mt-0.5 shrink-0 text-warning" />
          <div>
            <p className="text-sm font-medium text-fg">
              {t('totals.pendingLine', { count: totals.pendingCount })}
            </p>
            <p className="mt-0.5 text-xs text-muted">{t('totals.note')}</p>
          </div>
        </div>
      )}
    </Card>
  );
}
