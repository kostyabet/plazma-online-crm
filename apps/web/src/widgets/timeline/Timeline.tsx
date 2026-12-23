import { useTranslation } from 'react-i18next';
import type { OrderEvent } from '@plazma/shared';
import { Card, CardHeader, CardTitle, ClockIcon } from '@/shared/ui';
import { useFormat } from '@/shared/i18n/useFormat';

export function Timeline({ events }: { events: OrderEvent[] }) {
  const { t } = useTranslation();
  const { date } = useFormat();

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle>{t('timeline.title')}</CardTitle>
      </CardHeader>
      <div className="px-5 pb-5 sm:px-6 sm:pb-6">
        {events.length === 0 ? (
          <p className="text-sm text-muted">{t('timeline.empty')}</p>
        ) : (
          <ol className="relative ml-1 border-l border-border">
            {events.map((e) => (
              <li key={e.id} className="relative mb-5 pl-6 last:mb-0">
                <span className="absolute -left-[9px] top-0.5 flex h-4 w-4 items-center justify-center rounded-full border border-border bg-surface">
                  <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden />
                </span>
                <p className="text-sm font-medium text-fg text-balance">{e.title}</p>
                <p className="mt-0.5 flex items-center gap-1 text-xs text-muted">
                  <ClockIcon width={12} height={12} />
                  {date(e.createdAt)}
                </p>
              </li>
            ))}
          </ol>
        )}
      </div>
    </Card>
  );
}
