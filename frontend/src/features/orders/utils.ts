import type { Order, OrderStatus, PaymentMethod, PaymentStatus } from './types/order.types'

export const ORDER_STATUS_LABEL: Record<OrderStatus, string> = {
  pending: 'Pending',
  confirmed: 'Confirmed',
  processing: 'Processing',
  shipped: 'Shipped',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
}

export const PAYMENT_STATUS_LABEL: Record<PaymentStatus, string> = {
  pending: 'Awaiting payment',
  paid: 'Paid',
  failed: 'Failed',
  refunded: 'Refunded',
}

export const PAYMENT_METHOD_LABEL: Record<PaymentMethod, string> = {
  cash_on_delivery: 'Cash on delivery',
  card: 'Credit / debit card',
}

export const PAYMENT_METHODS: PaymentMethod[] = ['cash_on_delivery', 'card']

/** Same rule as the API: the customer can cancel until the order is being prepared. */
export function canCancel(order: Order): boolean {
  return order.status === 'pending' || order.status === 'confirmed'
}

/** A new payment attempt is possible when nothing is paid or in progress and the order is alive. */
export function canPay(order: Order): boolean {
  if (order.status === 'cancelled') return false
  return !order.payments.some((p) => p.status === 'paid' || p.status === 'pending')
}

export function formatDateTime(value: string): string {
  return new Date(value).toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short' })
}

/** The forward steps an order goes through (cancelled is shown separately). */
export const ORDER_STEPS: OrderStatus[] = ['pending', 'confirmed', 'processing', 'shipped', 'delivered']
