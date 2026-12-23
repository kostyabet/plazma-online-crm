import { useTranslation } from 'react-i18next';
import type { ProcessingStatus } from '@plazma/shared';
import { Badge, type BadgeTone } from '@/shared/ui';

const TONE: Record<ProcessingStatus, BadgeTone> = {
  received: 'info',
  sourcing: 'info',
  offer_ready: 'accent',
  ready_to_pay: 'success',
  awaiting_clarification: 'warning',
};

export function StatusBadge({
  status,
  className,
}: {
  status: ProcessingStatus;
  className?: string;
}) {
  const { t } = useTranslation();
  return (
    <Badge tone={TONE[status]} dot className={className} data-testid="processing-status">
      {t(`processing.${status}`)}
    </Badge>
  );
}
