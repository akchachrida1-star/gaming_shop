import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Button } from '../components/ui/Button'
import { buttonStyles } from '../components/ui/button-styles'
import { ErrorMessage } from '../components/ui/ErrorMessage'
import { PageLoader } from '../components/ui/Spinner'
import { useAuth } from '../features/auth/hooks/useAuth'
import { useCart } from '../features/cart/hooks/useCart'
import { useGuestCartMerge } from '../features/cart/hooks/useGuestCartMerge'
import type { CartView } from '../features/cart/types/cart.types'
import { getLineIssue } from '../features/cart/utils'
import { DeliveryFormFields } from '../features/orders/components/DeliveryForm'
import {
  EMPTY_DELIVERY,
  toDeliveryInfo,
  validateDelivery,
  type DeliveryErrors,
  type DeliveryValues,
} from '../features/orders/delivery'
import { PaymentMethodPicker } from '../features/orders/components/PaymentMethodPicker'
import { usePlaceOrder } from '../features/orders/hooks/useOrderMutations'
import type { DeliveryInfo, PaymentMethod } from '../features/orders/types/order.types'
import { formatPrice, getErrorMessage } from '../lib/utils'

function Card({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="space-y-4 rounded-card border border-border bg-surface p-5 shadow-card">
      <h2 className="text-lg font-bold">{title}</h2>
      {children}
    </section>
  )
}

interface CheckoutFormProps {
  cart: CartView
  submitting: boolean
  /** The cart has a line that cannot be bought: the form stays, the button is disabled. */
  blocked?: boolean
  onSubmit: (delivery: DeliveryInfo, method: PaymentMethod) => void
}

function CheckoutForm({ cart, submitting, blocked = false, onSubmit }: CheckoutFormProps) {
  const { user, isAuthenticated } = useAuth()

  const [values, setValues] = useState<DeliveryValues>({
    ...EMPTY_DELIVERY,
    customer_email: user?.email ?? '',
  })
  const [errors, setErrors] = useState<DeliveryErrors>({})
  const [method, setMethod] = useState<PaymentMethod>('cash_on_delivery')

  function handleChange(field: keyof DeliveryValues, value: string) {
    setValues((current) => ({ ...current, [field]: value }))
    setErrors((current) => ({ ...current, [field]: undefined }))
  }

  function handleSubmit(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    const found = validateDelivery(values)
    setErrors(found)
    if (Object.keys(found).length > 0) return

    onSubmit(toDeliveryInfo(values), method)
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_22rem]"
    >
      <div className="min-w-0 space-y-6">
        {!isAuthenticated && (
          <p className="rounded-lg bg-primary-soft px-4 py-3 text-sm">
            Checking out as a guest.{' '}
            <Link
              to="/login"
              state={{ from: { pathname: '/checkout' } }}
              className="font-medium text-primary-hover underline"
            >
              Log in
            </Link>{' '}
            to keep track of your orders in your account.
          </p>
        )}

        <Card title="Delivery details">
          <DeliveryFormFields values={values} errors={errors} onChange={handleChange} />
        </Card>

        <Card title="Payment">
          <PaymentMethodPicker value={method} onChange={setMethod} disabled={submitting} />
        </Card>
      </div>

      <aside className="space-y-4 self-start rounded-card border border-border bg-surface p-5 shadow-card lg:sticky lg:top-24">
        <h2 className="text-lg font-bold">Your order</h2>
        <ul className="divide-y divide-border text-sm">
          {cart.lines.map((line) => (
            <li key={line.key} className="flex justify-between gap-3 py-2">
              <span className="min-w-0">
                <span className="line-clamp-2 font-medium">{line.product.name}</span>
                <span className="text-text-secondary">× {line.quantity}</span>
              </span>
              <span className="shrink-0 font-medium">{formatPrice(line.subtotal)}</span>
            </li>
          ))}
        </ul>
        <div className="flex justify-between border-t border-border pt-3">
          <span className="font-semibold">Total</span>
          <span className="text-xl font-bold">{formatPrice(cart.totalAmount)}</span>
        </div>
        <Button type="submit" size="lg" className="w-full" loading={submitting} disabled={blocked}>
          Place order
        </Button>
        <Link to="/cart" className="block text-center text-sm text-primary-hover hover:underline">
          Back to cart
        </Link>
      </aside>
    </form>
  )
}

export function CheckoutPage() {
  const { isLoading: authLoading } = useAuth()
  const cart = useCart()
  const merge = useGuestCartMerge()
  const navigate = useNavigate()
  // lives here (not in the form) so it survives the cart emptying itself after a successful order
  const placeOrder = usePlaceOrder()
  // the cart at the moment of submitting: the real one empties itself as the order goes through
  const [submitted, setSubmitted] = useState<CartView | null>(null)

  function handleSubmit(delivery: DeliveryInfo, method: PaymentMethod) {
    setSubmitted(cart)
    placeOrder.mutate(
      { delivery, lines: cart.lines, method },
      {
        onSuccess: ({ order, paymentError }) =>
          navigate('/order-success', {
            replace: true,
            state: { order, paymentFailed: paymentError != null },
          }),
      },
    )
  }

  // while ordering keep the SAME form on screen (typed values survive a failed attempt)
  const ordering = placeOrder.isPending || placeOrder.isSuccess
  if (ordering && submitted) {
    return (
      <div>
        <h1 className="mb-6 text-3xl font-bold">Checkout</h1>
        {/* same child positions as the normal render below, so React keeps the form (and its values) */}
        {false}
        <CheckoutForm cart={submitted} submitting onSubmit={handleSubmit} />
      </div>
    )
  }

  if (authLoading || cart.isLoading || merge.isFetching) {
    return <PageLoader />
  }
  if (cart.isError) {
    return <ErrorMessage message={getErrorMessage(cart.error)} />
  }

  if (cart.lines.length === 0) {
    return (
      <div className="rounded-card border border-dashed border-border-strong bg-surface py-16 text-center">
        <p className="text-lg font-semibold">Your cart is empty</p>
        <p className="mt-1 text-text-secondary">Add something before checking out.</p>
        <Link to="/products" className={buttonStyles({ className: 'mt-6' })}>
          Browse products
        </Link>
      </div>
    )
  }

  const blocked = cart.lines.some((line) => getLineIssue(line) !== null)

  return (
    <div>
      <h1 className="mb-6 text-3xl font-bold">Checkout</h1>
      {/* one slot for every notice, so the form below is never remounted (typed values stay) */}
      {placeOrder.isError || blocked ? (
        <div className="mb-6 space-y-2">
          {placeOrder.isError && <ErrorMessage message={getErrorMessage(placeOrder.error)} />}
          {blocked && (
            <ErrorMessage message="Some items in your cart are unavailable or exceed the stock. Fix your cart to place the order." />
          )}
          <p className="text-sm text-text-secondary">
            Nothing was charged.{' '}
            <Link to="/cart" className="font-medium text-primary-hover underline">
              {blocked ? 'Fix my cart' : 'Review your cart'}
            </Link>
          </p>
        </div>
      ) : (
        false
      )}
      <CheckoutForm cart={cart} submitting={false} blocked={blocked} onSubmit={handleSubmit} />
    </div>
  )
}
