import { useState } from 'react'
import { Button } from '../../../components/ui/Button'
import { ErrorMessage } from '../../../components/ui/ErrorMessage'
import { Input } from '../../../components/ui/Input'
import { getErrorMessage } from '../../../lib/utils'
import { useUpdateOrderStatus, useUpdatePaymentStatus } from '../hooks/useAdminOrders'
import type { Order, OrderStatus, Payment } from '../types/order.types'
import {
  NEXT_ORDER_STATUSES,
  NEXT_PAYMENT_STATUSES,
  ORDER_ACTION_LABEL,
  ORDER_STATUS_LABEL,
  PAYMENT_ACTION_LABEL,
} from '../utils'

const HINT: Partial<Record<OrderStatus, string>> = {
  cancelled: 'Cancelling puts the items back in stock and closes pending payments.',
  delivered: 'Delivering marks pending cash-on-delivery payments as paid.',
}

/** Buttons for the next allowed steps of an order (the API enforces the same rules). */
export function OrderStatusActions({ order }: { order: Order }) {
  const update = useUpdateOrderStatus()
  const next = NEXT_ORDER_STATUSES[order.status]

  function go(status: OrderStatus) {
    if (status === 'cancelled' && !window.confirm('Cancel this order? The items go back to stock.')) {
      return
    }
    update.mutate({ id: order.id, status })
  }

  return (
    <section className="space-y-3 rounded-card border border-border bg-surface p-5 shadow-card">
      <h3 className="text-lg font-bold">Order status</h3>
      {update.isError && <ErrorMessage message={getErrorMessage(update.error)} />}
      {next.length === 0 ? (
        <p className="text-sm text-text-secondary">
          This order is {ORDER_STATUS_LABEL[order.status].toLowerCase()}: no further change is possible.
        </p>
      ) : (
        <>
          <div className="flex flex-wrap gap-2">
            {next.map((status) => (
              <Button
                key={status}
                variant={status === 'cancelled' ? 'danger' : 'primary'}
                disabled={update.isPending}
                loading={update.isPending && update.variables?.status === status}
                onClick={() => go(status)}
              >
                {ORDER_ACTION_LABEL[status]}
              </Button>
            ))}
          </div>
          {next.map((status) => HINT[status] && (
            <p key={status} className="text-xs text-text-secondary">
              {HINT[status]}
            </p>
          ))}
        </>
      )}
    </section>
  )
}

/** Mark one payment paid / failed (optional reference) or refund a paid one. */
export function PaymentActions({ payment }: { payment: Payment }) {
  const update = useUpdatePaymentStatus()
  const [reference, setReference] = useState('')
  const next = NEXT_PAYMENT_STATUSES[payment.status]
  if (next.length === 0) return null

  function go(status: Payment['status']) {
    if (status === 'refunded' && !window.confirm('Mark this payment as refunded?')) return
    update.mutate({
      paymentId: payment.id,
      payload: { status, transaction_reference: status === 'paid' ? reference.trim() || null : null },
    })
  }

  return (
    <div className="mt-3 space-y-2 rounded-lg bg-surface-muted p-3">
      {update.isError && <ErrorMessage message={getErrorMessage(update.error)} />}
      {next.includes('paid') && (
        <Input
          label="Transaction reference (optional)"
          maxLength={100}
          value={reference}
          onChange={(e) => setReference(e.target.value)}
        />
      )}
      <div className="flex flex-wrap gap-2">
        {next.map((status) => (
          <Button
            key={status}
            size="sm"
            variant={status === 'paid' ? 'primary' : 'secondary'}
            disabled={update.isPending}
            loading={update.isPending && update.variables?.payload.status === status}
            onClick={() => go(status)}
          >
            {PAYMENT_ACTION_LABEL[status]}
          </Button>
        ))}
      </div>
    </div>
  )
}
