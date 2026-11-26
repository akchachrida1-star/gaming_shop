import { api } from '../../../lib/axios'
import { cleanParams } from '../../../lib/utils'
import type { Page } from '../../../types/common.types'
import type {
  AdminOrderListParams,
  Order,
  OrderStatus,
  OrderSummary,
  Payment,
  PaymentStatusPayload,
} from '../types/order.types'

export async function getAdminOrders(params: AdminOrderListParams): Promise<Page<OrderSummary>> {
  const { data } = await api.get<Page<OrderSummary>>('/admin/orders', {
    params: cleanParams(params),
  })
  return data
}

export async function getAdminOrder(id: number): Promise<Order> {
  const { data } = await api.get<Order>(`/admin/orders/${id}`)
  return data
}

export async function updateOrderStatus(id: number, status: OrderStatus): Promise<Order> {
  const { data } = await api.patch<Order>(`/admin/orders/${id}/status`, { status })
  return data
}

export async function updatePaymentStatus(
  paymentId: number,
  payload: PaymentStatusPayload,
): Promise<Payment> {
  const { data } = await api.patch<Payment>(`/admin/payments/${paymentId}`, payload)
  return data
}
