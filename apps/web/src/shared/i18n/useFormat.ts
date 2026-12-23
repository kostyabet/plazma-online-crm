import { useTranslation } from 'react-i18next';
import { formatKopecks } from '@plazma/shared';
import { intlLocale } from './i18n';

/** Хук форматирования денег и дат в текущей локали. */
export function useFormat() {
  const { i18n } = useTranslation();
  const locale = intlLocale(i18n.language);

  return {
    locale,
    money: (kopecks: number, currency = 'RUB') => formatKopecks(kopecks, { currency, locale }),
    date: (iso: string) =>
      new Intl.DateTimeFormat(locale, {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      }).format(new Date(iso)),
  };
}
