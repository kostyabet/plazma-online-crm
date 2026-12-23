import { useTranslation } from 'react-i18next';
import type { Order } from '@plazma/shared';
import { isInvoiceAvailable } from '@plazma/shared';
import { DownloadInvoiceButton } from '@/features/download-invoice/DownloadInvoiceButton';
import { Badge, Card, DocIcon } from '@/shared/ui';

export function InvoiceCard({ order }: { order: Order }) {
  const { t } = useTranslation();
  const available = order.invoice != null && isInvoiceAvailable(order.processingStatus);

  return (
    <Card className="p-5 sm:p-6">
      <div className="flex items-start gap-3">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-surface-2 text-muted">
          <DocIcon width={22} height={22} />
        </span>
        <div className="min-w-0 flex-1">
          <h2 className="text-sm font-semibold">{t('invoice.title')}</h2>
          {order.invoice ? (
            <p className="text-xs text-muted">
              {t('invoice.number', { number: order.invoice.number })}
            </p>
          ) : (
            <p className="text-xs text-muted">{t('invoice.unavailable')}</p>
          )}
          <Badge tone="warning" className="mt-2">
            {t('common.trainingInvoice')}
          </Badge>
        </div>
      </div>

      <div className="mt-4">
        <DownloadInvoiceButton orderNumber={order.number} disabled={!available} />
        <p className="mt-2 text-xs text-muted">
          {available ? t('invoice.hint') : t('invoice.unavailable')}
        </p>
      </div>
    </Card>
  );
}
