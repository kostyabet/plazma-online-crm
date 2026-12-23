import type { Order, OrderSummary, PaymentStatus, ProcessingStatus } from '@plazma/shared';
import { http } from '@/shared/lib/http';

export interface UpdateStatusPayload {
  processingStatus?: ProcessingStatus;
  paymentStatus?: PaymentStatus;
}

export const orderApi = {
  list: () => http<OrderSummary[]>('/orders'),
  getByNumber: (number: string) => http<Order>(`/orders/${encodeURIComponent(number)}`),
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
