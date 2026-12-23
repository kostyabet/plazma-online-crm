import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import type { OrderSummary } from '@plazma/shared';
import { useDeleteOrder, useOrders, StatusBadge, PaymentBadge } from '@/entities/order';
import { CreateOrderDialog } from '@/features/create-order/CreateOrderDialog';
import { Button, Card, ChevronRightIcon, Dialog, PlusIcon, Skeleton, TrashIcon } from '@/shared/ui';
import { useFormat } from '@/shared/i18n/useFormat';

export function OrdersListPage() {
  const { t } = useTranslation();
  const { data: orders, isLoading } = useOrders();
  const [createOpen, setCreateOpen] = useState(false);
  const [toDelete, setToDelete] = useState<OrderSummary | null>(null);

  return (
    <div className="animate-fade-in space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">{t('orders.title')}</h1>
          <p className="mt-1 text-sm text-muted">{t('orders.subtitle')}</p>
        </div>
        <Button size="sm" onClick={() => setCreateOpen(true)}>
          <PlusIcon width={16} height={16} />
          {t('orders.add')}
        </Button>
      </div>

      {isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} className="h-44 rounded-3xl" />
          ))}
        </div>
      ) : orders && orders.length > 0 ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {orders.map((o) => (
            <OrderCard key={o.number} order={o} onDelete={() => setToDelete(o)} />
          ))}
        </div>
      ) : (
        <Card className="p-10 text-center text-sm text-muted">{t('orders.empty')}</Card>
      )}

      <CreateOrderDialog open={createOpen} onClose={() => setCreateOpen(false)} />
      <DeleteDialog order={toDelete} onClose={() => setToDelete(null)} />
    </div>
  );
}

function OrderCard({ order, onDelete }: { order: OrderSummary; onDelete: () => void }) {
  const { t } = useTranslation();
  const { money } = useFormat();

  return (
    <Card className="group relative flex flex-col p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-accent/40">
      {!order.isSeed && (
        <button
          type="button"
          onClick={onDelete}
          aria-label={t('common.delete')}
          className="absolute right-3 top-3 z-10 flex h-8 w-8 items-center justify-center rounded-full text-muted opacity-0 transition-all hover:bg-surface-2 hover:text-danger focus-visible:opacity-100 group-hover:opacity-100"
        >
          <TrashIcon width={16} height={16} />
        </button>
      )}

      <Link to={`/orders/${order.number}`} className="flex min-h-0 flex-1 flex-col outline-none">
        <p className="text-xs font-medium uppercase tracking-wide text-muted">
          {t('common.order')}
        </p>
        <p className="text-xl font-bold tracking-tight">№{order.number}</p>

        <div className="mt-3 flex flex-wrap gap-2">
          <StatusBadge status={order.processingStatus} />
          <PaymentBadge status={order.paymentStatus} />
        </div>

        <div className="mt-auto flex items-end justify-between gap-2 pt-5">
          <div>
            <p className="text-lg font-bold tabular-nums">
              {money(order.pricedKopecks, order.currency)}
            </p>
            <p className="text-xs text-muted">
              {t('items.subtitle', { priced: order.pricedCount, total: order.totalCount })}
            </p>
          </div>
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-surface-2 text-muted transition-colors group-hover:bg-accent group-hover:text-accent-fg">
            <ChevronRightIcon width={16} height={16} />
          </span>
        </div>
      </Link>
    </Card>
  );
}

function DeleteDialog({ order, onClose }: { order: OrderSummary | null; onClose: () => void }) {
  const { t } = useTranslation();
  const del = useDeleteOrder();

  return (
    <Dialog
      open={order != null}
      onClose={() => !del.isPending && onClose()}
      title={t('orders.deleteTitle')}
      footer={
        <>
          <Button variant="secondary" size="sm" onClick={onClose} disabled={del.isPending}>
            {t('common.cancel')}
          </Button>
          <Button
            variant="danger"
            size="sm"
            disabled={del.isPending}
            onClick={() =>
              order && del.mutate(order.number, { onSuccess: onClose, onError: onClose })
            }
          >
            {del.isPending ? t('common.loading') : t('common.delete')}
          </Button>
        </>
      }
    >
      <p className="text-sm text-muted">{t('orders.deleteConfirm', { number: order?.number })}</p>
    </Dialog>
  );
}
