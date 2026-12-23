/** Утилиты для работы с деньгами. Деньги везде хранятся и считаются в копейках (целые). */

/** Форматирует копейки в строку рублей: 13178600 → "131 786 ₽". */
export function formatKopecks(
  kopecks: number,
  options: { currency?: string; locale?: string } = {},
): string {
  const { currency = 'RUB', locale = 'ru-RU' } = options;
  const rubles = kopecks / 100;
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
    maximumFractionDigits: rubles % 1 === 0 ? 0 : 2,
  }).format(rubles);
}

/** Группирует число разрядами без символа валюты: 131786 → "131 786". */
export function formatNumber(value: number, locale = 'ru-RU'): string {
  return new Intl.NumberFormat(locale).format(value);
}
