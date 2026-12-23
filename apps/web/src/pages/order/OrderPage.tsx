import { useTranslation } from 'react-i18next';
import { Link, useParams } from 'react-router-dom';
import { useOrder } from '@/entities/order';
import { OrderHeader } from '@/widgets/order-header/OrderHeader';
import { StatusStepper } from '@/widgets/status-stepper/StatusStepper';
import { ItemsSection } from '@/widgets/items-table/ItemsSection';
import { TotalsPanel } from '@/widgets/totals-panel/TotalsPanel';
import { InvoiceCard } from '@/widgets/invoice-card/InvoiceCard';
import { Timeline } from '@/widgets/timeline/Timeline';
import { NotificationsLog } from '@/widgets/notifications-log/NotificationsLog';
import { NotFoundView } from '@/pages/not-found/NotFoundView';
import { AlertIcon, Card, ChevronRightIcon, Skeleton } from '@/shared/ui';

export function OrderPage() {
  const { t } = useTranslation();
  const params = useParams();
  const number = params.number ?? '';
  const { data: order, isLoading, isError } = useOrder(number);

  if (isLoading) return <OrderSkeleton />;
  if (isError || !order) return <NotFoundView />;

  return (
    <div className="animate-fade-in space-y-5">
      <Link
        to="/orders"
        className="inline-flex items-center gap-1 text-sm text-muted transition-colors hover:text-fg"
      >
        <ChevronRightIcon width={16} height={16} className="rotate-180" />
        {t('orders.allOrders')}
      </Link>

      <OrderHeader order={order} />
      <StatusStepper processing={order.processingStatus} payment={order.paymentStatus} />
      <ItemsSection order={order} />

      {order.note && (
        <Card className="flex items-start gap-2.5 border-warning/40 bg-warning/[0.06] p-5">
          <AlertIcon width={18} height={18} className="mt-0.5 shrink-0 text-warning" />
          <div>
            <p className="text-sm font-semibold">{t('note.title')}</p>
            <p className="mt-0.5 text-balance text-sm text-muted">{order.note}</p>
          </div>
        </Card>
      )}

      <div className="grid items-start gap-5 lg:grid-cols-2">
        <TotalsPanel order={order} />
        <InvoiceCard order={order} />
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <Timeline events={order.events} order={order} />
        <NotificationsLog items={order.notifications} />
      </div>
    </div>
  );
}

function OrderSkeleton() {
  return (
    <div className="space-y-5">
      <Skeleton className="h-5 w-32 rounded-full" />
      <Skeleton className="h-52 rounded-3xl" />
      <Skeleton className="h-40 rounded-3xl" />
      <Skeleton className="h-72 rounded-3xl" />
    </div>
  );
}
