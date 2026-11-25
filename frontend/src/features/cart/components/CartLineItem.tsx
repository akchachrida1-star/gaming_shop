import { Link } from 'react-router-dom'
import { QuantityInput } from '../../../components/ui/QuantityInput'
import { formatPrice } from '../../../lib/utils'
import { ProductPicture } from '../../products/components/ProductPicture'
import { getPrimaryImage } from '../../products/utils'
import type { CartLine } from '../types/cart.types'
import { getLineIssue } from '../utils'

interface CartLineItemProps {
  line: CartLine
  disabled?: boolean
  onQuantityChange: (quantity: number) => void
  onRemove: () => void
}

export function CartLineItem({ line, disabled = false, onQuantityChange, onRemove }: CartLineItemProps) {
  const { product } = line
  const image = getPrimaryImage(product.images)
  const issue = getLineIssue(line)

  return (
    <li className="flex gap-4 rounded-card border border-border bg-surface p-4 shadow-card">
      <Link to={`/products/${product.id}`} className="shrink-0">
        <ProductPicture
          url={image?.image_url}
          alt={image?.alt_text ?? product.name}
          className="h-20 w-20 rounded-lg sm:h-24 sm:w-24"
        />
      </Link>

      <div className="flex min-w-0 flex-1 flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0 space-y-1">
          <Link
            to={`/products/${product.id}`}
            className="line-clamp-2 font-semibold hover:text-primary-hover"
          >
            {product.name}
          </Link>
          <p className="text-sm text-text-secondary">{formatPrice(product.price)} each</p>
          {issue === 'unavailable' && (
            <p role="alert" className="text-sm font-medium text-danger-text">
              No longer available. Remove it to continue.
            </p>
          )}
          {issue === 'over-stock' && (
            <p role="alert" className="text-sm font-medium text-warning-text">
              Only {product.stock_quantity} left. Lower the quantity to continue.
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 sm:flex-nowrap sm:justify-end">
          <QuantityInput
            label={`Quantity of ${product.name}`}
            value={line.quantity}
            max={Math.max(product.stock_quantity, 1)}
            disabled={disabled || issue === 'unavailable'}
            onChange={onQuantityChange}
          />
          <p className="ml-auto text-right font-bold sm:ml-0 sm:w-28">{formatPrice(line.subtotal)}</p>
          <button
            type="button"
            onClick={onRemove}
            disabled={disabled}
            aria-label={`Remove ${product.name} from cart`}
            className="text-sm font-medium text-danger-text hover:underline disabled:opacity-50"
          >
            Remove
          </button>
        </div>
      </div>
    </li>
  )
}
