import { Link, Navigate, useLocation } from 'react-router-dom'
import { buttonStyles } from '../components/ui/button-styles'
import { PageLoader } from '../components/ui/Spinner'
import { useAuth } from '../features/auth/hooks/useAuth'
import { OrderView } from '../features/orders/components/OrderView'
import type { Order } from '../features/orders/types/order.types'

interface SuccessState {
  order?: Order
  paymentFailed?: boolean
}

export function OrderSuccessPage() {
  const { isAuthenticated, isLoading } = useAuth()
  const state = useLocation().state as SuccessState | null
  const order = state?.order

  if (isLoading) return <PageLoader />
  // opened directly or refreshed: there is nothing to confirm, send the visitor to where orders live
  if (!order?.order_number) {
    return <Navigate to={isAuthenticated ? '/orders' : '/track'} replace />
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="rounded-card border border-success/30 bg-success-soft p-6 text-center">
        <h1 className="text-3xl font-bold text-success-text">Thank you, {order.customer_name}!</h1>
        <p className="mt-2 text-text-primary">Your order has been placed.</p>
        <p className="mt-3 text-sm text-text-secondary">Order number</p>
        <p className="text-2xl font-bold tracking-wider" data-testid="order-number">
          {order.order_number}
        </p>
        <p className="mt-3 text-sm text-text-secondary">
          {isAuthenticated
            ? 'You can follow it from "My orders".'
            : `Keep this number: with ${order.customer_email} it lets you track the order.`}
        </p>
      </div>

      {state?.paymentFailed && (
        <p role="alert" className="rounded-lg border border-warning-text/30 bg-warning-soft px-4 py-3 text-sm text-warning-text">
          Your order is saved, but we could not register the payment method.{' '}
          {isAuthenticated ? 'Open the order to choose it again.' : 'Use "Track order" to choose it again.'}
        </p>
      )}

      <OrderView order={order} />

      <div className="flex flex-wrap gap-3">
        <Link to="/products" className={buttonStyles()}>
          Continue shopping
        </Link>
        {isAuthenticated ? (
          <Link to={`/orders/${order.id}`} className={buttonStyles({ variant: 'secondary' })}>
            View my order
          </Link>
        ) : (
          <Link
            to={`/track?order=${encodeURIComponent(order.order_number)}`}
            className={buttonStyles({ variant: 'secondary' })}
          >
            Track this order
          </Link>
        )}
      </div>
    </div>
  )
}
