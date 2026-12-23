import { useTranslation } from 'react-i18next';
import type { Order } from '@plazma/shared';
import { isInvoiceAvailable } from '@plazma/shared';
import { DownloadInvoiceButton } from '@/features/download-invoice/DownloadInvoiceButton';
import { Badge, Card, DocIcon } from '@/shared/ui';

export function InvoiceCard({ order }: { order: Order }) {
  const { t } = useTranslation();
  const available = order.invoice != null && isInvoiceAvailable(order.processingStatus);

  return (
    <Card className="flex flex-col p-5 sm:p-6">
      <div className="flex items-center gap-3">
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-accent/15 text-accent-fg dark:text-accent">
          <DocIcon width={24} height={24} />
        </span>
        <div className="min-w-0 flex-1">
          <h2 className="text-base font-semibold tracking-tight">{t('invoice.title')}</h2>
          <p className="truncate text-sm text-muted">
            {order.invoice
              ? t('invoice.number', { number: order.invoice.number })
              : t('invoice.unavailable')}
          </p>
        </div>
      </div>

      <div className="mt-4">
        <Badge tone="warning">{t('common.trainingInvoice')}</Badge>
      </div>

      <div className="mt-auto pt-5">
        <DownloadInvoiceButton orderNumber={order.number} disabled={!available} />
        <p className="mt-2 text-xs text-muted">
          {available ? t('invoice.hint') : t('invoice.unavailable')}
        </p>
      </div>
    </Card>
  );
}
