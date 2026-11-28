import { Link } from 'react-router-dom'
import { ErrorMessage } from '../components/ui/ErrorMessage'
import { PageLoader } from '../components/ui/Spinner'
import { CategorySlideshow } from '../features/home/components/CategorySlideshow'
import { ProductList } from '../features/products/components/ProductList'
import { useProducts } from '../features/products/hooks/useProducts'
import { getErrorMessage } from '../lib/utils'

export function HomePage() {
  const latest = useProducts({ limit: 4, sort: 'newest' })

  return (
    <div className="space-y-14">
      <CategorySlideshow />

      <section>
        <div className="mb-5 flex items-end justify-between">
          <h2 className="text-2xl font-bold">Latest products</h2>
          <Link to="/products" className="text-sm font-medium text-primary-hover hover:underline">
            View all →
          </Link>
        </div>
        {latest.isPending ? (
          <PageLoader />
        ) : latest.isError ? (
          <ErrorMessage message={getErrorMessage(latest.error)} />
        ) : (
          <ProductList products={latest.data.items} />
        )}
      </section>
    </div>
  )
}