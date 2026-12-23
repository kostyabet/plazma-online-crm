/** Базовый URL API. В dev и в docker проксируется на NestJS, по умолчанию /api. */
export const API_URL = (import.meta.env.VITE_API_URL as string | undefined) ?? '/api';

/** Прямая ссылка на PDF-счёт (используется для скачивания). */
export function invoiceUrl(orderNumber: string): string {
  return `${API_URL}/orders/${encodeURIComponent(orderNumber)}/invoice`;
}
