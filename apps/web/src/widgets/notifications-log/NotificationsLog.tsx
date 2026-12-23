import { useTranslation } from 'react-i18next';
import type { Notification } from '@plazma/shared';
import { Card, CardHeader, CardTitle, MailIcon, SmsIcon } from '@/shared/ui';
import { useFormat } from '@/shared/i18n/useFormat';

export function NotificationsLog({ items }: { items: Notification[] }) {
  const { t } = useTranslation();
  const { date } = useFormat();

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle>{t('notifications.title')}</CardTitle>
        <p className="mt-0.5 text-xs text-muted">{t('notifications.subtitle')}</p>
      </CardHeader>
      <div className="px-5 pb-5 sm:px-6 sm:pb-6">
        {items.length === 0 ? (
          <p className="text-sm text-muted">{t('notifications.empty')}</p>
        ) : (
          <ul className="flex flex-col gap-3">
            {items.map((n) => (
              <li
                key={n.id}
                className="flex gap-3 rounded-2xl border border-border bg-surface-2/40 p-3.5"
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-surface text-muted">
                  {n.channel === 'email' ? (
                    <MailIcon width={18} height={18} />
                  ) : (
                    <SmsIcon width={18} height={18} />
                  )}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-baseline justify-between gap-2">
                    <p className="text-sm font-medium text-balance">{n.subject}</p>
                    <span className="shrink-0 text-xs text-muted">{date(n.sentAt)}</span>
                  </div>
                  <p className="mt-0.5 text-sm text-muted text-balance">{n.body}</p>
                  <p className="mt-1 text-[11px] uppercase tracking-wide text-muted">
                    {n.channel === 'email'
                      ? t('notifications.channelEmail')
                      : t('notifications.channelSms')}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </Card>
  );
}
