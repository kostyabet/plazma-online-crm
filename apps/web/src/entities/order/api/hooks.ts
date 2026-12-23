import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { Order } from '@plazma/shared';
import { orderApi, orderKeys, type CreateOrderPayload, type UpdateStatusPayload } from './orderApi';

export function useOrder(number: string) {
  return useQuery({
    queryKey: orderKeys.detail(number),
    queryFn: () => orderApi.getByNumber(number),
  });
}

export function useOrders() {
  return useQuery({
    queryKey: orderKeys.all,
    queryFn: () => orderApi.list(),
  });
}

export function useUpdateStatus(number: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: UpdateStatusPayload) => orderApi.updateStatus(number, payload),
    onSuccess: (order: Order) => {
      qc.setQueryData(orderKeys.detail(number), order);
      void qc.invalidateQueries({ queryKey: orderKeys.all });
      void qc.invalidateQueries({ queryKey: orderKeys.detail(number) });
    },
  });
}

export function useCreateOrder() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateOrderPayload) => orderApi.create(payload),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: orderKeys.all });
    },
  });
}

export function useDeleteOrder() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (number: string) => orderApi.remove(number),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: orderKeys.all });
    },
  });
}
