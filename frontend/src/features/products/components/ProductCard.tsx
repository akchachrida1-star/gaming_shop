import { Link } from 'react-router-dom'
import { formatPrice } from '../../../lib/utils'
import type { ProductSummary } from '../types/product.types'
import { getPrimaryImage } from '../utils'
import { ProductPicture } from './ProductPicture'
import { StockBadge } from './StockBadge'

export function ProductCard({ product }: { product: ProductSummary }) {
  const image = getPrimaryImage(product.images)

  return (
    <Link
      to={`/products/${product.id}`}
      className="group flex flex-col overflow-hidden rounded-xl border border-slate-800 bg-slate-900 transition hover:border-indigo-500/60"
    >
      <ProductPicture
        url={image?.image_url}
        alt={image?.alt_text ?? product.name}
        className="aspect-square w-full transition-transform duration-300 group-hover:scale-105"
      />
      <div className="flex flex-1 flex-col gap-2 p-4">
        <h3 className="line-clamp-2 font-semibold text-slate-100">{product.name}</h3>
        <div className="mt-auto flex items-center justify-between gap-2">
          <span className="text-lg font-bold text-indigo-300">{formatPrice(product.price)}</span>
          <StockBadge quantity={product.stock_quantity} />
        </div>
      </div>
    </Link>
  )
}
