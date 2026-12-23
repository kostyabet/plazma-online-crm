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

const SECTIONS = [
  { id: 'order-steps', key: 'nav.steps' },
  { id: 'order-items', key: 'nav.items' },
  { id: 'order-totals', key: 'nav.total' },
  { id: 'order-history', key: 'nav.history' },
] as const;

export function OrderPage() {
  const { t } = useTranslation();
  const params = useParams();
  const number = params.number ?? '';
  const { data: order, isLoading, isError } = useOrder(number);

  if (isLoading) return <OrderSkeleton />;
  if (isError || !order) return <NotFoundView />;

  return (
    <div className="animate-fade-in">
      <Link
        to="/orders"
        className="inline-flex items-center gap-1 text-sm text-muted transition-colors hover:text-fg"
      >
        <ChevronRightIcon width={16} height={16} className="rotate-180" />
        {t('orders.allOrders')}
      </Link>

      {/* Мобильная навигация по разделам (липкая под шапкой) */}
      <nav className="sticky top-16 z-20 -mx-4 mt-3 overflow-x-auto border-y border-border bg-bg/90 px-4 py-2 backdrop-blur sm:hidden">
        <div className="flex gap-2">
          {SECTIONS.map((s) => (
            <a
              key={s.id}
              href={`#${s.id}`}
              className="shrink-0 rounded-full border border-border bg-surface px-3 py-1.5 text-xs font-medium text-muted transition-colors hover:text-fg"
            >
              {t(s.key)}
            </a>
          ))}
        </div>
      </nav>

      <div className="mt-4 space-y-5 sm:mt-5">
        <OrderHeader order={order} />

        <section id="order-steps" className="scroll-mt-28 sm:scroll-mt-6">
          <StatusStepper processing={order.processingStatus} payment={order.paymentStatus} />
        </section>

        <section id="order-items" className="scroll-mt-28 sm:scroll-mt-6">
          <ItemsSection order={order} />
        </section>

        {order.note && (
          <Card className="flex items-start gap-2.5 border-warning/40 bg-warning/[0.06] p-5">
            <AlertIcon width={18} height={18} className="mt-0.5 shrink-0 text-warning" />
            <div>
              <p className="text-sm font-semibold">{t('note.title')}</p>
              <p className="mt-0.5 text-balance text-sm text-muted">{order.note}</p>
            </div>
          </Card>
        )}

        <section
          id="order-totals"
          className="grid scroll-mt-28 items-start gap-5 sm:scroll-mt-6 lg:grid-cols-2"
        >
          <TotalsPanel order={order} />
          <InvoiceCard order={order} />
        </section>

        <section
          id="order-history"
          className="grid scroll-mt-28 gap-5 sm:scroll-mt-6 lg:grid-cols-2"
        >
          <Timeline events={order.events} order={order} />
          <NotificationsLog items={order.notifications} />
        </section>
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
