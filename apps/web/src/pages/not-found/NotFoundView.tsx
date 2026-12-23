import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { Button, Card, AlertIcon } from '@/shared/ui';

export function NotFoundView() {
  const { t } = useTranslation();
  return (
    <Card className="flex flex-col items-center gap-4 p-10 text-center">
      <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-warning/15 text-warning">
        <AlertIcon width={26} height={26} />
      </span>
      <div>
        <h1 className="text-xl font-semibold">{t('notFound.title')}</h1>
        <p className="mt-1 max-w-sm text-sm text-muted">{t('notFound.text')}</p>
      </div>
      <Link to="/orders/853933">
        <Button variant="secondary">{t('notFound.back')}</Button>
      </Link>
    </Card>
  );
}
