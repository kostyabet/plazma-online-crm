import { useTranslation } from 'react-i18next';
import type { PaymentStatus } from '@plazma/shared';
import { Badge, type BadgeTone } from '@/shared/ui';

const TONE: Record<PaymentStatus, BadgeTone> = {
  unpaid: 'neutral',
  partially_paid: 'warning',
  paid: 'success',
};

export function PaymentBadge({ status, className }: { status: PaymentStatus; className?: string }) {
  const { t } = useTranslation();
  return (
    <Badge tone={TONE[status]} dot className={className}>
      {t('payment.label')}: {t(`payment.${status}`)}
    </Badge>
  );
}
