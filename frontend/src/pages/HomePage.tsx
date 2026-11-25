import { Link } from 'react-router-dom'
import { buttonStyles } from '../components/ui/button-styles'
import { ErrorMessage } from '../components/ui/ErrorMessage'
import { PageLoader } from '../components/ui/Spinner'
import { ProductList } from '../features/products/components/ProductList'
import { useProducts } from '../features/products/hooks/useProducts'
import { getErrorMessage } from '../lib/utils'

export function HomePage() {
  const latest = useProducts({ limit: 4, sort: 'newest' })

  return (
    <div className="space-y-14">
      <section className="rounded-card bg-gradient-to-br from-primary to-primary-hover px-6 py-16 text-center text-white shadow-card sm:py-24">
        <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
          Gaming PCs, consoles & games
        </h1>
        <p className="mx-auto mt-4 max-w-xl text-white">
          Everything for your setup, from graphics cards to the latest releases.
        </p>
        <Link
          to="/products"
          className={buttonStyles({
            variant: 'secondary',
            size: 'lg',
            className: 'mt-8 border-transparent text-primary-hover',
          })}
        >
          Shop now
        </Link>
      </section>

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
