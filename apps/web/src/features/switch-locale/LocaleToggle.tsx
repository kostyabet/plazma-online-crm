import { useTranslation } from 'react-i18next';
import { LOCALE_STORAGE_KEY, SUPPORTED_LOCALES } from '@/shared/i18n/i18n';
import { cn } from '@/shared/lib/cn';

export function LocaleToggle() {
  const { i18n, t } = useTranslation();

  const change = (lng: string) => {
    void i18n.changeLanguage(lng);
    window.localStorage.setItem(LOCALE_STORAGE_KEY, lng);
    document.documentElement.lang = lng;
  };

  return (
    <div
      role="group"
      aria-label={t('header.language')}
      className="inline-flex items-center gap-0.5 rounded-full border border-border bg-surface p-0.5"
    >
      {SUPPORTED_LOCALES.map((lng) => (
        <button
          key={lng}
          type="button"
          aria-pressed={i18n.language === lng}
          onClick={() => change(lng)}
          className={cn(
            'h-9 rounded-full px-3 text-xs font-semibold uppercase transition-colors',
            i18n.language === lng
              ? 'bg-accent text-accent-fg'
              : 'text-muted hover:bg-surface-2 hover:text-fg',
          )}
        >
          {lng}
        </button>
      ))}
    </div>
  );
}
