import { useTranslation } from 'react-i18next';
import { ThemeToggle } from '@/features/switch-theme/ThemeToggle';
import { LocaleToggle } from '@/features/switch-locale/LocaleToggle';
import { PackageIcon } from '@/shared/ui';

export function AppHeader() {
  const { t } = useTranslation();
  return (
    <header className="sticky top-0 z-30 border-b border-border bg-bg/80 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-5xl items-center justify-between gap-3 px-4 sm:px-6">
        <div className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-2xl bg-accent text-accent-fg">
            <PackageIcon width={20} height={20} />
          </span>
          <span className="text-sm font-semibold tracking-tight sm:text-base">{t('brand')}</span>
        </div>
        <div className="flex items-center gap-2">
          <LocaleToggle />
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
