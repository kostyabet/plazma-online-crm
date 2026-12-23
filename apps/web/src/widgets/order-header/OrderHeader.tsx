import { useTranslation } from 'react-i18next';
import type { Order } from '@plazma/shared';
import { requiresBuyerAction } from '@plazma/shared';
import { PaymentBadge, StatusBadge } from '@/entities/order';
import { Badge, Card, InfoIcon } from '@/shared/ui';
import { useFormat } from '@/shared/i18n/useFormat';
import { cn } from '@/shared/lib/cn';

/** Подбирает ключ CTA «что делать дальше» под текущее состояние заявки. */
function ctaKey(order: Order): string {
  if (order.processingStatus === 'awaiting_clarification') return 'cta.awaiting_clarification';
  if (order.processingStatus === 'ready_to_pay') {
    return order.paymentStatus === 'paid' ? 'cta.ready_to_pay_paid' : 'cta.ready_to_pay';
  }
  return `cta.${order.processingStatus}`;
}

export function OrderHeader({ order }: { order: Order }) {
  const { t } = useTranslation();
  const { date } = useFormat();
  const needsAction = requiresBuyerAction(order.processingStatus, order.paymentStatus);
  const p = order.payer;

  return (
    <Card className="accent-glow overflow-hidden">
      <div className="p-5 sm:p-7">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-muted">
              {t('common.order')}
            </p>
            <h1 className="mt-0.5 text-2xl font-bold tracking-tight sm:text-3xl">
              №{order.number}
            </h1>
            <p className="mt-1 text-xs text-muted">
              {t('common.updated')}: {date(order.updatedAt)}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge status={order.processingStatus} />
            <PaymentBadge status={order.paymentStatus} />
          </div>
        </div>

        {/* «Что делать дальше» — подсказка под текущее состояние заявки */}
        <div
          data-testid="order-cta"
          className={cn(
            'mt-5 flex items-start gap-2.5 rounded-2xl border px-4 py-3 text-sm',
            needsAction ? 'border-warning/40 bg-warning/10' : 'border-border bg-surface-2',
          )}
        >
          <InfoIcon
            width={18}
            height={18}
            className={cn('mt-0.5 shrink-0', needsAction ? 'text-warning' : 'text-muted')}
          />
          <p className="text-fg">{t(ctaKey(order))}</p>
        </div>
      </div>

      {/* Реквизиты плательщика */}
      <div className="border-t border-border bg-surface-2/50 p-5 sm:p-7">
        <div className="mb-3 flex items-center gap-2">
          <h2 className="text-sm font-semibold">{t('payer.title')}</h2>
          {p.isFictional && <Badge tone="warning">{t('common.trainingData')}</Badge>}
        </div>
        <div className="grid gap-x-8 gap-y-3 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <p className="text-base font-medium text-balance">{p.name}</p>
          </div>
          <Requisite label={t('payer.inn')} value={p.inn} />
          <Requisite label={t('payer.kpp')} value={p.kpp} />
          <Requisite label={t('payer.address')} value={p.address} />
          <Requisite label={t('payer.email')} value={p.email} />
        </div>
      </div>
    </Card>
  );
}

function Requisite({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0">
      <p className="text-xs text-muted">{label}</p>
      <p className="truncate text-sm text-fg" title={value}>
        {value}
      </p>
    </div>
  );
}
