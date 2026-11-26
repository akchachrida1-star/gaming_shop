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

export const ORDER_STATUSES: OrderStatus[] = [...ORDER_STEPS, 'cancelled']

/** Mirrors the API (ALLOWED_TRANSITIONS): the API stays the judge, this only decides which buttons to show. */
export const NEXT_ORDER_STATUSES: Record<OrderStatus, OrderStatus[]> = {
  pending: ['confirmed', 'cancelled'],
  confirmed: ['processing', 'cancelled'],
  processing: ['shipped', 'cancelled'],
  shipped: ['delivered'],
  delivered: [],
  cancelled: [],
}

export const NEXT_PAYMENT_STATUSES: Record<PaymentStatus, PaymentStatus[]> = {
  pending: ['paid', 'failed'],
  paid: ['refunded'],
  failed: [],
  refunded: [],
}

/** Button text for moving an order forward. */
export const ORDER_ACTION_LABEL: Record<OrderStatus, string> = {
  pending: 'Back to pending',
  confirmed: 'Confirm order',
  processing: 'Start processing',
  shipped: 'Mark as shipped',
  delivered: 'Mark as delivered',
  cancelled: 'Cancel order',
}

export const PAYMENT_ACTION_LABEL: Record<PaymentStatus, string> = {
  pending: 'Back to pending',
  paid: 'Mark as paid',
  failed: 'Mark as failed',
  refunded: 'Refund',
}
