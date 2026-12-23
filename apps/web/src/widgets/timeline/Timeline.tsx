import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { Order, OrderEvent } from '@plazma/shared';
import { StatusBadge, PaymentBadge } from '@/entities/order';
import { Card, CardHeader, CardTitle, ClockIcon, Dialog } from '@/shared/ui';
import { useFormat } from '@/shared/i18n/useFormat';

const PREVIEW_COUNT = 3;

export function Timeline({ events, order }: { events: OrderEvent[]; order: Order }) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);

  // Новые события сверху.
  const sorted = [...events].reverse();
  const preview = sorted.slice(0, PREVIEW_COUNT);
  const hasMore = sorted.length > PREVIEW_COUNT;

  return (
    <Card className="flex flex-col">
      <CardHeader className="pb-3">
        <CardTitle>{t('timeline.title')}</CardTitle>
      </CardHeader>
      <div className="flex min-h-0 flex-1 flex-col px-5 pb-5 sm:px-6 sm:pb-6">
        {sorted.length === 0 ? (
          <p className="text-sm text-muted">{t('timeline.empty')}</p>
        ) : (
          <TimelineList events={preview} />
        )}

        {hasMore && (
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="mt-4 self-start rounded-full border border-border bg-surface px-4 py-2 text-xs font-semibold transition-colors hover:bg-surface-2"
          >
            {t('timeline.showAll', { count: sorted.length })}
          </button>
        )}
      </div>

      <Dialog open={open} onClose={() => setOpen(false)} title={t('timeline.fullTitle')}>
        <div className="space-y-5">
          <div className="rounded-2xl border border-border bg-surface-2/50 p-4">
            <p className="text-xs font-medium uppercase tracking-wide text-muted">
              {t('common.order')} №{order.number}
            </p>
            <p className="mt-1 text-sm font-medium text-balance">{order.payer.name}</p>
            <div className="mt-2 flex flex-wrap gap-2">
              <StatusBadge status={order.processingStatus} />
              <PaymentBadge status={order.paymentStatus} />
            </div>
          </div>
          <TimelineList events={sorted} />
        </div>
      </Dialog>
    </Card>
  );
}

function TimelineList({ events }: { events: OrderEvent[] }) {
  const { date } = useFormat();
  return (
    <ol className="relative ml-1 border-l border-border">
      {events.map((e) => (
        <li key={e.id} className="relative mb-5 pl-6 last:mb-0">
          <span className="absolute -left-[9px] top-0.5 flex h-4 w-4 items-center justify-center rounded-full border border-border bg-surface">
            <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden />
          </span>
          <p className="text-balance text-sm font-medium text-fg">{e.title}</p>
          <p className="mt-0.5 flex items-center gap-1 text-xs text-muted">
            <ClockIcon width={12} height={12} />
            {date(e.createdAt)}
          </p>
        </li>
      ))}
    </ol>
  );
}
