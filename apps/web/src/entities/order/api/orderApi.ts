import type { Order, OrderSummary, PaymentStatus, ProcessingStatus } from '@plazma/shared';
import { http } from '@/shared/lib/http';

export interface UpdateStatusPayload {
  processingStatus?: ProcessingStatus;
  paymentStatus?: PaymentStatus;
  /** Demo: обойти валидацию допустимости перехода (панель проверяющего). */
  force?: boolean;
}

export interface CreateOrderPayload {
  number?: string;
  payer: {
    name: string;
    inn?: string;
    kpp?: string;
    address?: string;
    email?: string;
  };
  processingStatus?: ProcessingStatus;
  paymentStatus?: PaymentStatus;
  items?: { clientName: string; quantity: number; unit?: string }[];
}

export const orderApi = {
  list: () => http<OrderSummary[]>('/orders'),
  getByNumber: (number: string) => http<Order>(`/orders/${encodeURIComponent(number)}`),
  create: (payload: CreateOrderPayload) =>
    http<Order>('/orders', { method: 'POST', body: JSON.stringify(payload) }),
  remove: (number: string) =>
    http<void>(`/orders/${encodeURIComponent(number)}`, { method: 'DELETE' }),
  updateStatus: (number: string, payload: UpdateStatusPayload) =>
    http<Order>(`/orders/${encodeURIComponent(number)}/status`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),
};

export const orderKeys = {
  all: ['orders'] as const,
  detail: (number: string) => ['order', number] as const,
};
