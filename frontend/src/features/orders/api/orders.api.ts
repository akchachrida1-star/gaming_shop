import { api } from '../../../lib/axios'
import { cleanParams } from '../../../lib/utils'
import type { Page } from '../../../types/common.types'
import type {
  DeliveryInfo,
  GuestCheckoutPayload,
  Order,
  OrderSummary,
  Payment,
  PaymentMethod,
  TrackOrderPayload,
} from '../types/order.types'

export async function checkout(payload: DeliveryInfo): Promise<Order> {
  const { data } = await api.post<Order>('/orders/checkout', payload)
  return data
}

export async function guestCheckout(payload: GuestCheckoutPayload): Promise<Order> {
  const { data } = await api.post<Order>('/orders/guest-checkout', payload)
  return data
}

export async function trackOrder(payload: TrackOrderPayload): Promise<Order> {
  const { data } = await api.post<Order>('/orders/track', payload)
  return data
}

export async function getMyOrders(params: { skip: number; limit: number }): Promise<Page<OrderSummary>> {
  const { data } = await api.get<Page<OrderSummary>>('/orders', { params: cleanParams(params) })
  return data
}

export async function getMyOrder(orderId: number): Promise<Order> {
  const { data } = await api.get<Order>(`/orders/${orderId}`)
  return data
}

export async function cancelOrder(orderId: number): Promise<Order> {
  const { data } = await api.post<Order>(`/orders/${orderId}/cancel`)
  return data
}

export async function payOrder(orderId: number, method: PaymentMethod): Promise<Payment> {
  const { data } = await api.post<Payment>(`/orders/${orderId}/payments`, { method })
  return data
}

export async function payGuestOrder(
  access: TrackOrderPayload,
  method: PaymentMethod,
): Promise<Payment> {
  const { data } = await api.post<Payment>('/payments/guest', { ...access, method })
  return data
}
