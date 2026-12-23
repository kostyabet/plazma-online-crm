import { useTranslation } from 'react-i18next';
import {
  PROCESSING_FLOW,
  processingStepIndex,
  type PaymentStatus,
  type ProcessingStatus,
} from '@plazma/shared';
import { PaymentBadge } from '@/entities/order';
import { Card, CardHeader, CardTitle, CheckIcon } from '@/shared/ui';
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
        {/* Десктоп: горизонтально — точка сверху, подпись строго под ней */}
        <ol className="hidden sm:flex">
          {PROCESSING_FLOW.map((step, i) => {
            const state = stateOf(i);
            const isLast = i === PROCESSING_FLOW.length - 1;
            return (
              <li key={step} className="relative flex flex-1 flex-col items-center text-center">
                {!isLast && (
                  <span
                    aria-hidden
                    className={cn(
                      // Линия заполняет только промежуток между точками (не заходит под кружки).
                      'absolute top-4 h-0.5 w-[calc(100%-2rem)] -translate-y-1/2 left-[calc(50%+1rem)]',
                      state === 'passed' ? 'bg-accent' : 'bg-border',
                    )}
                  />
                )}
                <StepDot state={state} index={i} />
                <StepLabel
                  state={state}
                  title={t(`processingShort.${step}`)}
                  nowLabel={t('stepper.current')}
                />
              </li>
            );
          })}
        </ol>

        {/* Мобайл: вертикально — точка слева, подпись справа от неё */}
        <ol className="flex flex-col sm:hidden">
          {PROCESSING_FLOW.map((step, i) => {
            const state = stateOf(i);
            const isLast = i === PROCESSING_FLOW.length - 1;
            return (
              <li key={step} className="flex gap-3">
                <div className="flex flex-col items-center">
                  <StepDot state={state} index={i} />
                  {!isLast && (
                    <span
                      aria-hidden
                      className={cn(
                        'my-1 w-0.5 flex-1',
                        state === 'passed' ? 'bg-accent' : 'bg-border',
                      )}
                    />
                  )}
                </div>
                <div className="pb-5 pt-1">
                  <StepLabel
                    state={state}
                    title={t(`processingShort.${step}`)}
                    nowLabel={t('stepper.current')}
                    align="left"
                  />
                </div>
              </li>
            );
          })}
        </ol>

        <p className="mt-4 text-xs text-muted">{t('stepper.paymentTrack')}</p>
      </div>
    </Card>
  );
}

function StepDot({ state, index }: { state: StepState; index: number }) {
  return (
    <span
      className={cn(
        'relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border text-sm font-semibold transition-colors',
        state === 'passed' && 'border-accent bg-accent text-accent-fg',
        state === 'current' && 'border-accent bg-accent/15 text-fg ring-4 ring-accent/20',
        state === 'upcoming' && 'border-border bg-surface text-muted',
      )}
    >
      {state === 'passed' ? <CheckIcon width={16} height={16} /> : index + 1}
    </span>
  );
}

function StepLabel({
  state,
  title,
  nowLabel,
  align = 'center',
}: {
  state: StepState;
  title: string;
  nowLabel: string;
  align?: 'center' | 'left';
}) {
  return (
    <div className={cn('mt-2 sm:px-1', align === 'left' && 'mt-0')}>
      <p className={cn('text-sm font-medium', state === 'upcoming' ? 'text-muted' : 'text-fg')}>
        {title}
      </p>
      {state === 'current' && (
        <p className="text-xs font-medium text-accent-fg/70 dark:text-accent">{nowLabel}</p>
      )}
    </div>
  );
}
