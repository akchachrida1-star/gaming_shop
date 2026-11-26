import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { productKeys } from '../../products/hooks/useProducts'
import {
  getAdminOrder,
  getAdminOrders,
  updateOrderStatus,
  updatePaymentStatus,
} from '../api/orders.admin.api'
import type { AdminOrderListParams, OrderStatus, PaymentStatusPayload } from '../types/order.types'
import { orderKeys } from './orderKeys'

export function useAdminOrders(params: AdminOrderListParams) {
  return useQuery({
    queryKey: orderKeys.adminList(params),
    queryFn: () => getAdminOrders(params),
    placeholderData: keepPreviousData,
  })
}

export function useAdminOrder(id: number) {
  return useQuery({
    queryKey: orderKeys.adminDetail(id),
    queryFn: () => getAdminOrder(id),
    enabled: Number.isInteger(id) && id > 0,
  })
}

export function useUpdateOrderStatus() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, status }: { id: number; status: OrderStatus }) => updateOrderStatus(id, status),
    onSuccess: (_order, { status }) => {
      void queryClient.invalidateQueries({ queryKey: orderKeys.all })
      // cancelling puts the items back in stock
      if (status === 'cancelled') void queryClient.invalidateQueries({ queryKey: productKeys.all })
    },
  })
}

export function useUpdatePaymentStatus() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ paymentId, payload }: { paymentId: number; payload: PaymentStatusPayload }) =>
      updatePaymentStatus(paymentId, payload),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: orderKeys.all }),
  })
}
