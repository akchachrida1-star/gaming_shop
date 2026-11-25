import { cn } from '../../../lib/utils'
import { ORDER_STATUS_LABEL, PAYMENT_STATUS_LABEL } from '../utils'
import type { OrderStatus, PaymentStatus } from '../types/order.types'

const TONE = {
  neutral: 'bg-surface-muted text-text-primary',
  info: 'bg-primary-soft text-primary-hover',
  success: 'bg-success-soft text-success-text',
  warning: 'bg-warning-soft text-warning-text',
  danger: 'bg-danger-soft text-danger-text',
}

const ORDER_TONE: Record<OrderStatus, keyof typeof TONE> = {
  pending: 'warning',
  confirmed: 'info',
  processing: 'info',
  shipped: 'info',
  delivered: 'success',
  cancelled: 'danger',
}

const PAYMENT_TONE: Record<PaymentStatus, keyof typeof TONE> = {
  pending: 'warning',
  paid: 'success',
  failed: 'danger',
  refunded: 'neutral',
}

function Badge({ tone, children }: { tone: keyof typeof TONE; children: string }) {
  return (
    <span className={cn('inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold', TONE[tone])}>
      {children}
    </span>
  )
}

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  return <Badge tone={ORDER_TONE[status]}>{ORDER_STATUS_LABEL[status]}</Badge>
}

export function PaymentStatusBadge({ status }: { status: PaymentStatus }) {
  return <Badge tone={PAYMENT_TONE[status]}>{PAYMENT_STATUS_LABEL[status]}</Badge>
}
