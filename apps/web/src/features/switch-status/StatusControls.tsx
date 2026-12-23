import { useTranslation } from 'react-i18next';
import {
  PAYMENT_STATUSES,
  PROCESSING_STATUSES,
  type PaymentStatus,
  type ProcessingStatus,
} from '@plazma/shared';
import { useUpdateStatus } from '@/entities/order';
import { cn } from '@/shared/lib/cn';

interface Props {
  orderNumber: string;
  processing: ProcessingStatus;
  payment: PaymentStatus;
}

function Segment<T extends string>({
  label,
  values,
  current,
  translate,
  disabled,
  onPick,
}: {
  label: string;
  values: readonly T[];
  current: T;
  translate: (v: T) => string;
  disabled: boolean;
  onPick: (v: T) => void;
}) {
  return (
    <div>
      <p className="mb-1.5 text-xs font-medium text-muted">{label}</p>
      <div className="flex flex-wrap gap-1.5">
        {values.map((v) => (
          <button
            key={v}
            type="button"
            disabled={disabled}
            aria-pressed={current === v}
            onClick={() => onPick(v)}
            className={cn(
              'rounded-full border px-3 py-1.5 text-xs font-medium transition-colors disabled:opacity-50',
              current === v
                ? 'border-accent bg-accent text-accent-fg'
                : 'border-border bg-surface text-fg hover:bg-surface-2',
            )}
          >
            {translate(v)}
          </button>
        ))}
      </div>
    </div>
  );
}

/** Demo-контролы смены статуса обработки и оплаты (панель проверяющего). */
export function StatusControls({ orderNumber, processing, payment }: Props) {
  const { t } = useTranslation();
  const mutation = useUpdateStatus(orderNumber);
  const busy = mutation.isPending;

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <Segment<ProcessingStatus>
        label={t('demo.processing')}
        values={PROCESSING_STATUSES}
        current={processing}
        translate={(v) => t(`processing.${v}`)}
        disabled={busy}
        onPick={(v) => mutation.mutate({ processingStatus: v, force: true })}
      />
      <Segment<PaymentStatus>
        label={t('demo.payment')}
        values={PAYMENT_STATUSES}
        current={payment}
        translate={(v) => t(`payment.${v}`)}
        disabled={busy}
        onPick={(v) => mutation.mutate({ paymentStatus: v, force: true })}
      />
    </div>
  );
}
