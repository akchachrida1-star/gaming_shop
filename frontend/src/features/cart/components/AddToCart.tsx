import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Button } from '../../../components/ui/Button'
import { ErrorMessage } from '../../../components/ui/ErrorMessage'
import { QuantityInput } from '../../../components/ui/QuantityInput'
import { getErrorMessage } from '../../../lib/utils'
import type { ProductDetail } from '../../products/types/product.types'
import { useAddToCart } from '../hooks/useCartMutations'

export function AddToCart({ product }: { product: ProductDetail }) {
  const [quantity, setQuantity] = useState(1)
  const addToCart = useAddToCart()

  if (product.stock_quantity <= 0) {
    return (
      <Button size="lg" disabled className="w-full sm:w-auto">
        Out of stock
      </Button>
    )
  }

  function handleQuantityChange(next: number) {
    setQuantity(next)
    addToCart.reset() // old "added" / error message no longer applies
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-3">
        <QuantityInput
          value={quantity}
          onChange={handleQuantityChange}
          max={product.stock_quantity}
          disabled={addToCart.isPending}
        />
        <Button
          size="lg"
          loading={addToCart.isPending}
          onClick={() => addToCart.mutate({ product, quantity })}
        >
          Add to cart
        </Button>
      </div>

      {addToCart.isError && <ErrorMessage message={getErrorMessage(addToCart.error)} />}
      {addToCart.isSuccess && (
        <p role="status" className="text-sm font-medium text-success-text">
          Added to your cart.{' '}
          <Link to="/cart" className="underline hover:text-primary-hover">
            View cart
          </Link>
        </p>
      )}
    </div>
  )
}
