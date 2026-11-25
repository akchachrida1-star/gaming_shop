import { Link } from 'react-router-dom'
import { Button } from '../../../components/ui/Button'
import { buttonStyles } from '../../../components/ui/button-styles'
import { formatPrice } from '../../../lib/utils'

interface CartSummaryProps {
  totalItems: number
  totalAmount: string
  /** Some line cannot be bought as it is (out of stock, removed...). */
  blocked: boolean
}

export function CartSummary({ totalItems, totalAmount, blocked }: CartSummaryProps) {
  return (
    <div className="space-y-4 rounded-card border border-border bg-surface p-5 shadow-card lg:sticky lg:top-24">
      <h2 className="text-lg font-bold">Order summary</h2>
      <dl className="space-y-2 text-sm">
        <div className="flex justify-between">
          <dt className="text-text-secondary">Items</dt>
          <dd className="font-medium">{totalItems}</dd>
        </div>
        <div className="flex justify-between border-t border-border pt-3 text-base">
          <dt className="font-semibold">Total</dt>
          <dd className="text-xl font-bold">{formatPrice(totalAmount)}</dd>
        </div>
      </dl>
      {blocked ? (
        <Button size="lg" disabled className="w-full">
          Proceed to checkout
        </Button>
      ) : (
        <Link to="/checkout" className={buttonStyles({ size: 'lg', className: 'w-full' })}>
          Proceed to checkout
        </Link>
      )}
      {blocked && (
        <p className="text-xs text-text-secondary">
          Fix the highlighted items above before checking out.
        </p>
      )}
    </div>
  )
}
