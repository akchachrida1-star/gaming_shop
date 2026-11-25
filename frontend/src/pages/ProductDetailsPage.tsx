import { isAxiosError } from 'axios'
import { Link, useParams } from 'react-router-dom'
import { buttonStyles } from '../components/ui/button-styles'
import { ErrorMessage } from '../components/ui/ErrorMessage'
import { PageLoader } from '../components/ui/Spinner'
import { AddToCart } from '../features/cart/components/AddToCart'
import { ProductGallery } from '../features/products/components/ProductGallery'
import { StockBadge } from '../features/products/components/StockBadge'
import { useProduct } from '../features/products/hooks/useProducts'
import { formatDate, formatPrice, getErrorMessage } from '../lib/utils'

function NotFound() {
  return (
    <div className="py-16 text-center">
      <h1 className="text-2xl font-bold">Product not found</h1>
      <p className="mt-2 text-text-secondary">It may have been removed or is no longer available.</p>
      <Link to="/products" className={buttonStyles({ className: 'mt-6' })}>
        Back to products
      </Link>
    </div>
  )
}

export function ProductDetailsPage() {
  const { productId } = useParams()
  const id = Number(productId)
  const { data: product, isPending, isError, error } = useProduct(id)

  if (!Number.isInteger(id) || (isError && isAxiosError(error) && error.response?.status === 404)) {
    return <NotFound />
  }
  if (isPending) {
    return <PageLoader />
  }
  if (isError) {
    return <ErrorMessage message={getErrorMessage(error)} />
  }

  const game = product.game_detail
  const gameRows: [string, string | null][] = game
    ? [
        ['Platform', game.platform.name],
        ['Genre', game.genre],
        ['Publisher', game.publisher],
        ['Developer', game.developer],
        ['Release date', game.release_date ? formatDate(game.release_date) : null],
        ['Edition', game.edition],
      ]
    : []

  return (
    <div className="space-y-6">
      <nav className="text-sm text-text-secondary">
        <Link to="/products" className="hover:text-primary-hover hover:underline">
          Products
        </Link>
        {' / '}
        <Link
          to={`/products?category_id=${product.category.id}`}
          className="hover:text-primary-hover hover:underline"
        >
          {product.category.name}
        </Link>
      </nav>

      <div className="grid gap-10 md:grid-cols-2">
        <ProductGallery images={product.images} name={product.name} />

        <div className="space-y-5">
          <div>
            {product.brand && (
              <p className="text-sm font-medium uppercase tracking-wide text-primary-hover">
                {product.brand.name}
              </p>
            )}
            <h1 className="mt-1 text-3xl font-bold">{product.name}</h1>
            <p className="mt-1 text-xs text-text-secondary">SKU: {product.sku}</p>
          </div>

          <div className="flex items-center gap-4">
            <span className="text-3xl font-bold text-text-primary">{formatPrice(product.price)}</span>
            <StockBadge quantity={product.stock_quantity} />
          </div>

          <AddToCart product={product} />

          {product.description && (
            <p className="whitespace-pre-line text-text-primary">{product.description}</p>
          )}

          {gameRows.length > 0 && (
            <dl className="divide-y divide-border rounded-card border border-border bg-surface shadow-card">
              {gameRows.map(
                ([label, value]) =>
                  value && (
                    <div key={label} className="flex justify-between gap-4 px-4 py-2 text-sm">
                      <dt className="text-text-secondary">{label}</dt>
                      <dd className="text-right font-medium text-text-primary">{value}</dd>
                    </div>
                  ),
              )}
            </dl>
          )}
        </div>
      </div>
    </div>
  )
}
