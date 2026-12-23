import { useTranslation } from 'react-i18next';
import { Link, useMatch } from 'react-router-dom';
import { useOrder } from '@/entities/order';
import { StatusControls } from '@/features/switch-status/StatusControls';
import { Drawer, ListIcon, Skeleton } from '@/shared/ui';

/**
 * Боковая панель проверяющего («Демо-режим») — глобальная, открывается кнопкой.
 * В реальном кабинете покупателя её нет: она нужна только чтобы вживую посмотреть,
 * как меняется интерфейс при разных статусах.
 */
export function DemoDrawer({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { t } = useTranslation();
  const match = useMatch('/orders/:number');
  const number = match?.params.number;

  return (
    <Drawer open={open} onClose={onClose} title={t('demo.title')} side="left">
      <div className="space-y-5">
        <p className="rounded-2xl border border-dashed border-accent/50 bg-accent/[0.06] px-4 py-3 text-xs text-muted">
          {t('demo.subtitle')}
        </p>

        {number ? (
          <DemoOrderControls number={number} />
        ) : (
          <p className="text-sm text-muted">{t('demo.openOrderHint')}</p>
        )}

        <Link
          to="/orders"
          onClick={onClose}
          className="flex items-center gap-2 rounded-2xl border border-border bg-surface-2/50 px-4 py-3 text-sm font-medium transition-colors hover:bg-surface-2"
        >
          <ListIcon width={18} height={18} className="text-muted" />
          {t('orders.allOrders')}
        </Link>
      </div>
    </Drawer>
  );
}

function DemoOrderControls({ number }: { number: string }) {
  const { t } = useTranslation();
  const { data: order, isLoading } = useOrder(number);

  if (isLoading || !order) {
    return <Skeleton className="h-40 rounded-2xl" />;
  }

  return (
    <div className="space-y-4">
      <p className="text-xs font-medium uppercase tracking-wide text-muted">
        {t('common.order')} №{order.number}
      </p>
      <StatusControls
        orderNumber={order.number}
        processing={order.processingStatus}
        payment={order.paymentStatus}
      />
    </div>
  );
}
