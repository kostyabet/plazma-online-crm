import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { ThemeToggle } from '@/features/switch-theme/ThemeToggle';
import { LocaleToggle } from '@/features/switch-locale/LocaleToggle';
import { PackageIcon } from '@/shared/ui';

export function AppHeader() {
  const { t } = useTranslation();
  return (
    <header className="sticky top-0 z-30 border-b border-border bg-bg/80 backdrop-blur">
      <div className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        <Link
          to="/"
          aria-label={t('brand')}
          className="flex items-center gap-2.5 rounded-xl outline-none transition-opacity hover:opacity-80 focus-visible:ring-2 focus-visible:ring-accent"
        >
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl bg-accent text-accent-fg">
            <PackageIcon width={20} height={20} />
          </span>
          <span className="hidden text-sm font-semibold tracking-tight min-[380px]:inline sm:text-base">
            {t('brand')}
          </span>
        </Link>
        <div className="flex items-center gap-2">
          <LocaleToggle />
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
