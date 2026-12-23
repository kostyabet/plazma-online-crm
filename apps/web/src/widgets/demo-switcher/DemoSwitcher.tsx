import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { Order } from '@plazma/shared';
import { DemoOrderSelect } from '@/features/select-demo-order/DemoOrderSelect';
import { StatusControls } from '@/features/switch-status/StatusControls';
import { BeakerIcon, ChevronDownIcon } from '@/shared/ui';
import { cn } from '@/shared/lib/cn';

/**
 * Панель проверяющего («Демо-режим»). Намеренно выделена пунктиром и подписью,
 * чтобы было видно: в реальном кабинете покупателя её нет.
 */
export function DemoSwitcher({ order }: { order: Order }) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(true);

  return (
    <section className="rounded-3xl border-2 border-dashed border-accent/50 bg-accent/[0.06]">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="flex w-full items-center justify-between gap-3 px-5 py-4 text-left"
      >
        <span className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-accent text-accent-fg">
            <BeakerIcon width={18} height={18} />
          </span>
          <span>
            <span className="block text-sm font-semibold">{t('demo.title')}</span>
            <span className="block text-xs text-muted">{open ? '' : t('demo.expand')}</span>
          </span>
        </span>
        <ChevronDownIcon
          width={18}
          height={18}
          className={cn('shrink-0 text-muted transition-transform', open && 'rotate-180')}
        />
      </button>

      {open && (
        <div className="space-y-4 px-5 pb-5">
          <p className="text-xs text-muted">{t('demo.subtitle')}</p>
          <DemoOrderSelect currentNumber={order.number} />
          <StatusControls
            orderNumber={order.number}
            processing={order.processingStatus}
            payment={order.paymentStatus}
          />
        </div>
      )}
    </section>
  );
}
