import { useTranslation } from 'react-i18next';
import { LOCALE_STORAGE_KEY, SUPPORTED_LOCALES } from '@/shared/i18n/i18n';
import { SegmentedControl, type SegmentOption } from '@/shared/ui';

export function LocaleToggle() {
  const { i18n, t } = useTranslation();

  const change = (lng: string) => {
    void i18n.changeLanguage(lng);
    window.localStorage.setItem(LOCALE_STORAGE_KEY, lng);
    document.documentElement.lang = lng;
  };

  const supported: readonly string[] = SUPPORTED_LOCALES;
  const current = supported.includes(i18n.language) ? i18n.language : (supported[0] ?? 'ru');

  const options: SegmentOption<string>[] = SUPPORTED_LOCALES.map((lng) => ({
    value: lng,
    label: lng.toUpperCase(),
    content: <span className="uppercase">{lng}</span>,
  }));

  return (
    <SegmentedControl
      ariaLabel={t('header.language')}
      options={options}
      value={current}
      onChange={change}
      itemClassName="w-10"
    />
  );
}
