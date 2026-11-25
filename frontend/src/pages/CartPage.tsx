import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Button } from '../components/ui/Button'
import { buttonStyles } from '../components/ui/button-styles'
import { ErrorMessage } from '../components/ui/ErrorMessage'
import { PageLoader } from '../components/ui/Spinner'
import { useAuth } from '../features/auth/hooks/useAuth'
import { CartLineItem } from '../features/cart/components/CartLineItem'
import { CartSummary } from '../features/cart/components/CartSummary'
import { useCart } from '../features/cart/hooks/useCart'
import {
  useClearCart,
  useRemoveFromCart,
  useSetCartQuantity,
} from '../features/cart/hooks/useCartMutations'
import { useGuestCartMerge } from '../features/cart/hooks/useGuestCartMerge'
import { getLineIssue } from '../features/cart/utils'
import { getErrorMessage } from '../lib/utils'

export function CartPage() {
  const { isAuthenticated } = useAuth()
  const cart = useCart()
  const merge = useGuestCartMerge()
  const setQuantity = useSetCartQuantity()
  const removeLine = useRemoveFromCart()
  const clearCart = useClearCart()
  const [noticeDismissed, setNoticeDismissed] = useState(false)

  // while the guest cart is being moved into the account, show a loader (not an empty cart)
  if (cart.isLoading || merge.isFetching) {
    return <PageLoader />
  }
  if (cart.isError) {
    return <ErrorMessage message={getErrorMessage(cart.error)} />
  }

  const busy = setQuantity.isPending || removeLine.isPending || clearCart.isPending
  const actionError = setQuantity.error ?? removeLine.error ?? clearCart.error
  const skipped = noticeDismissed ? [] : (merge.data?.skipped ?? [])

  function handleClear() {
    if (window.confirm('Remove every item from your cart?')) {
      clearCart.mutate()
    }
  }

  return (
    <div>
      <div className="mb-6 flex items-center justify-between gap-4">
        <h1 className="text-3xl font-bold">Your cart</h1>
        {cart.lines.length > 0 && (
          <Button variant="ghost" size="sm" onClick={handleClear} disabled={busy}>
            Clear cart
          </Button>
        )}
      </div>

      <div className="space-y-4">
        {skipped.length > 0 && (
          <div
            role="status"
            className="flex items-start justify-between gap-4 rounded-lg border border-warning-text/30 bg-warning-soft px-4 py-3 text-sm text-warning-text"
          >
            <div>
              <p className="font-medium">Some items from your guest cart could not be added:</p>
              <ul className="mt-1 list-disc pl-5">
                {skipped.map((item) => (
                  <li key={item.productId}>{item.message}</li>
                ))}
              </ul>
            </div>
            <button
              type="button"
              className="font-medium underline"
              onClick={() => setNoticeDismissed(true)}
            >
              Dismiss
            </button>
          </div>
        )}
        {actionError && <ErrorMessage message={getErrorMessage(actionError)} />}
      </div>

      {cart.lines.length === 0 ? (
        <div className="mt-4 rounded-card border border-dashed border-border-strong bg-surface py-16 text-center">
          <p className="text-lg font-semibold">Your cart is empty</p>
          <p className="mt-1 text-text-secondary">Find something you like and add it here.</p>
          <Link to="/products" className={buttonStyles({ className: 'mt-6' })}>
            Browse products
          </Link>
        </div>
      ) : (
        <div className="mt-4 grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_20rem]">
          <div className="min-w-0 space-y-4">
            {!isAuthenticated && (
              <p className="rounded-lg bg-primary-soft px-4 py-3 text-sm text-text-primary">
                You are shopping as a guest.{' '}
                <Link to="/login" className="font-medium text-primary-hover underline">
                  Log in
                </Link>{' '}
                and this cart will be saved to your account.
              </p>
            )}
            <ul className="space-y-4">
              {cart.lines.map((line) => (
                <CartLineItem
                  key={line.key}
                  line={line}
                  disabled={busy}
                  onQuantityChange={(quantity) => setQuantity.mutate({ line, quantity })}
                  onRemove={() => removeLine.mutate(line)}
                />
              ))}
            </ul>
          </div>

          <CartSummary
            totalItems={cart.totalItems}
            totalAmount={cart.totalAmount}
            blocked={cart.lines.some((line) => getLineIssue(line) !== null)}
          />
        </div>
      )}
    </div>
  )
}
