import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { formatPrice } from '../../../lib/utils'
import type { Order, Payment } from '../types/order.types'
import { formatDateTime, ORDER_STATUS_LABEL, ORDER_STEPS, PAYMENT_METHOD_LABEL } from '../utils'
import { OrderStatusBadge, PaymentStatusBadge } from './StatusBadge'

function Progress({ status }: { status: Order['status'] }) {
  if (status === 'cancelled') {
    return <p className="text-sm font-medium text-danger-text">This order was cancelled.</p>
  }
  const current = ORDER_STEPS.indexOf(status)
  return (
    <ol className="flex items-center" aria-label="Order progress">
      {ORDER_STEPS.map((step, index) => {
        const done = index <= current
        return (
          <li
            key={step}
            aria-current={index === current ? 'step' : undefined}
            className="flex flex-1 flex-col items-center gap-1 text-center"
          >
            <span
              className={
                'h-2 w-full ' +
                (done ? 'bg-primary' : 'bg-border') +
                (index === 0 ? ' rounded-l-full' : '') +
                (index === ORDER_STEPS.length - 1 ? ' rounded-r-full' : '')
              }
            />
            <span
              className={
                'text-[11px] sm:text-xs ' +
                (index === current ? 'font-bold text-text-primary' : 'text-text-secondary')
              }
            >
              {ORDER_STATUS_LABEL[step]}
            </span>
          </li>
        )
      })}
    </ol>
  )
}

/** Read-only view of an order: used for "my order" pages and for guest tracking. */
interface OrderViewProps {
  order: Order
  /** Admin screens add their buttons under each payment. */
  paymentActions?: (payment: Payment) => ReactNode
}

export function OrderView({ order, paymentActions }: OrderViewProps) {
  return (
    <div className="space-y-6">
      <section className="space-y-4 rounded-card border border-border bg-surface p-5 shadow-card">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold">Order {order.order_number}</h2>
            <p className="text-sm text-text-secondary">Placed on {formatDateTime(order.created_at)}</p>
          </div>
          <OrderStatusBadge status={order.status} />
        </div>
        <Progress status={order.status} />
      </section>

      <section className="rounded-card border border-border bg-surface p-5 shadow-card">
        <h3 className="mb-3 text-lg font-bold">Items</h3>
        <ul className="divide-y divide-border">
          {order.items.map((item) => (
            <li key={item.id} className="flex items-start justify-between gap-4 py-3">
              <div className="min-w-0">
                {item.product_id !== null ? (
                  <Link
                    to={`/products/${item.product_id}`}
                    className="font-medium hover:text-primary-hover"
                  >
                    {item.product_name}
                  </Link>
                ) : (
                  <p className="font-medium">{item.product_name}</p>
                )}
                <p className="text-xs text-text-secondary">SKU {item.sku}</p>
                <p className="text-sm text-text-secondary">
                  {item.quantity} × {formatPrice(item.unit_price)}
                </p>
              </div>
              <p className="shrink-0 font-semibold">{formatPrice(item.subtotal)}</p>
            </li>
          ))}
        </ul>
        <div className="flex justify-between border-t border-border pt-3">
          <span className="font-semibold">Total</span>
          <span className="text-xl font-bold">{formatPrice(order.total_amount)}</span>
        </div>
      </section>

      <div className="grid gap-6 md:grid-cols-2">
        <section className="rounded-card border border-border bg-surface p-5 shadow-card">
          <h3 className="mb-3 text-lg font-bold">Delivery</h3>
          <address className="space-y-0.5 text-sm not-italic">
            <p className="font-medium">{order.customer_name}</p>
            <p>{order.delivery_address}</p>
            <p>
              {order.postal_code ? `${order.postal_code} ` : ''}
              {order.city}
            </p>
            <p className="pt-2 text-text-secondary">{order.customer_phone}</p>
            <p className="text-text-secondary">{order.customer_email}</p>
          </address>
        </section>

        <section className="rounded-card border border-border bg-surface p-5 shadow-card">
          <h3 className="mb-3 text-lg font-bold">Payment</h3>
          {order.payments.length === 0 ? (
            <p className="text-sm text-text-secondary">No payment registered yet.</p>
          ) : (
            <ul className="space-y-3">
              {order.payments.map((payment) => (
                <li key={payment.id} className="text-sm">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="font-medium">{PAYMENT_METHOD_LABEL[payment.method]}</p>
                      <p className="text-xs text-text-secondary">{formatDateTime(payment.created_at)}</p>
                      {payment.transaction_reference && (
                        <p className="break-all text-xs text-text-secondary">
                          Ref. {payment.transaction_reference}
                        </p>
                      )}
                    </div>
                    <div className="text-right">
                      <PaymentStatusBadge status={payment.status} />
                      <p className="mt-1 font-semibold">{formatPrice(payment.amount)}</p>
                    </div>
                  </div>
                  {paymentActions?.(payment)}
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  )
}
