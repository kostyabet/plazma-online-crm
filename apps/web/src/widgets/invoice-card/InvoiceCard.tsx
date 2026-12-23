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
      <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
        {/* Инфо о счёте */}
        <div className="flex min-w-0 items-center gap-3">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-accent/15 text-accent-fg dark:text-accent">
            <DocIcon width={24} height={24} />
          </span>
          <div className="min-w-0">
            <h2 className="text-base font-semibold tracking-tight">{t('invoice.title')}</h2>
            <p className="truncate text-sm text-muted">
              {order.invoice
                ? t('invoice.number', { number: order.invoice.number })
                : t('invoice.unavailable')}
            </p>
            <Badge tone="warning" className="mt-2">
              {t('common.trainingInvoice')}
            </Badge>
          </div>
        </div>

        {/* Кнопка: справа на десктопе, снизу на мобиле */}
        <div className="shrink-0 sm:text-right">
          <DownloadInvoiceButton orderNumber={order.number} disabled={!available} />
          <p className="mt-2 max-w-[16rem] text-xs text-muted sm:ml-auto">
            {available ? t('invoice.hint') : t('invoice.unavailable')}
          </p>
        </div>
      </div>
    </Card>
  );
}
