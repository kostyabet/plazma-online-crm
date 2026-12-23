import { useTranslation } from 'react-i18next';
import {
  PROCESSING_FLOW,
  processingStepIndex,
  type PaymentStatus,
  type ProcessingStatus,
} from '@plazma/shared';
import { PaymentBadge } from '@/entities/order';
import { AlertIcon, Card, CardHeader, CardTitle, CheckIcon } from '@/shared/ui';
import { cn } from '@/shared/lib/cn';

type StepState = 'passed' | 'current' | 'upcoming';

export function StatusStepper({
  processing,
  payment,
}: {
  processing: ProcessingStatus;
  payment: PaymentStatus;
}) {
  const { t } = useTranslation();
  const onHold = processing === 'awaiting_clarification';
  const currentIndex = processingStepIndex(processing);

  const stateOf = (i: number): StepState => {
    if (onHold) return i === 0 ? 'passed' : 'upcoming';
    if (i < currentIndex) return 'passed';
    if (i === currentIndex) return 'current';
    return 'upcoming';
  };

  return (
    <Card>
      <CardHeader className="flex flex-col gap-1 pb-4 sm:flex-row sm:items-center sm:justify-between">
        <CardTitle>{t('stepper.title')}</CardTitle>
        <PaymentBadge status={payment} />
      </CardHeader>

      <div className="px-5 pb-5 sm:px-6 sm:pb-6">
        {/* Степпер: горизонтальный на десктопе, вертикальный на мобиле */}
        <ol className="flex flex-col gap-0 sm:flex-row sm:gap-0">
          {PROCESSING_FLOW.map((step, i) => {
            const state = stateOf(i);
            const isLast = i === PROCESSING_FLOW.length - 1;
            return (
              <li key={step} className="flex flex-1 sm:flex-col">
                {/* Мобайл: строка с кружком и линией слева */}
                <div className="flex items-start gap-3 sm:w-full sm:flex-col sm:items-center sm:gap-0">
                  <div className="flex flex-col items-center sm:w-full sm:flex-row">
                    <StepDot state={state} index={i} />
                    {!isLast && (
                      <span
                        className={cn(
                          'my-1 w-px flex-1 sm:my-0 sm:h-px sm:w-full',
                          state === 'passed' ? 'bg-accent' : 'bg-border',
                        )}
                        aria-hidden
                      />
                    )}
                  </div>
                  <div className="pb-6 sm:pb-0 sm:pt-2 sm:text-center">
                    <p
                      className={cn(
                        'text-sm font-medium',
                        state === 'upcoming' ? 'text-muted' : 'text-fg',
                      )}
                    >
                      {t(`processingShort.${step}`)}
                    </p>
                    {state === 'current' && (
                      <p className="text-xs text-accent-fg/70 dark:text-accent">
                        {t('stepper.current')}
                      </p>
                    )}
                  </div>
                </div>
              </li>
            );
          })}
        </ol>

        {onHold && (
          <div className="mt-2 flex items-center gap-2.5 rounded-2xl border border-warning/40 bg-warning/10 px-4 py-3">
            <AlertIcon width={18} height={18} className="shrink-0 text-warning" />
            <p className="text-sm font-medium text-fg">{t('stepper.sideNote')}</p>
          </div>
        )}

        <p className="mt-4 text-xs text-muted">{t('stepper.paymentTrack')}</p>
      </div>
    </Card>
  );
}

function StepDot({ state, index }: { state: StepState; index: number }) {
  return (
    <span
      className={cn(
        'flex h-8 w-8 shrink-0 items-center justify-center rounded-full border text-sm font-semibold transition-colors',
        state === 'passed' && 'border-accent bg-accent text-accent-fg',
        state === 'current' && 'border-accent bg-accent/15 text-fg ring-4 ring-accent/20',
        state === 'upcoming' && 'border-border bg-surface text-muted',
      )}
    >
      {state === 'passed' ? <CheckIcon width={16} height={16} /> : index + 1}
    </span>
  );
}
