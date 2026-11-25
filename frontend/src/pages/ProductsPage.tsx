import { useState } from 'react'
import { Button } from '../components/ui/Button'
import { ErrorMessage } from '../components/ui/ErrorMessage'
import { Pagination } from '../components/ui/Pagination'
import { PageLoader } from '../components/ui/Spinner'
import { ProductFilters } from '../features/products/components/ProductFilters'
import { ProductList } from '../features/products/components/ProductList'
import { useProductFilters } from '../features/products/hooks/useProductFilters'
import { useProducts } from '../features/products/hooks/useProducts'
import type { ProductFilterValues } from '../features/products/types/product.types'
import { cn, getErrorMessage } from '../lib/utils'

export function ProductsPage() {
  const { filters, page, pageSize, skip, setFilters, setPage } = useProductFilters()
  const { data, isPending, isError, error, isPlaceholderData } = useProducts({
    ...filters,
    skip,
    limit: pageSize,
  })
  // Phones: filters are a collapsible panel so products are visible right away
  const [filtersOpen, setFiltersOpen] = useState(false)
  // sorting is not a filter, so it is not counted in the badge
  const { sort: _sort, ...narrowing } = filters
  const activeFilters = Object.values(narrowing).filter((value) => value !== undefined).length

  function handlePageChange(nextPage: number) {
    setPage(nextPage)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  function handleFiltersChange(next: ProductFilterValues) {
    setFilters(next)
    setFiltersOpen(false)
  }

  return (
    <div>
      <div className="mb-6 flex items-center justify-between gap-4">
        <h1 className="text-3xl font-bold">Products</h1>
        <Button
          variant="secondary"
          size="sm"
          className="lg:hidden"
          aria-expanded={filtersOpen}
          aria-controls="product-filters"
          onClick={() => setFiltersOpen((open) => !open)}
        >
          {filtersOpen ? 'Hide filters' : `Filters${activeFilters > 0 ? ` (${activeFilters})` : ''}`}
        </Button>
      </div>

      <div className="grid gap-8 lg:grid-cols-[18rem_1fr]">
        <aside id="product-filters" className={cn(filtersOpen ? 'block' : 'hidden', 'lg:block')}>
          {/* key resets the form when the URL changes (reset, back button...) */}
          <ProductFilters
            key={JSON.stringify(filters)}
            filters={filters}
            onChange={handleFiltersChange}
          />
        </aside>

        <section className="space-y-6">
          {isPending ? (
            <PageLoader />
          ) : isError ? (
            <ErrorMessage message={getErrorMessage(error)} />
          ) : (
            <>
              <p className="text-sm text-text-secondary">
                {data.total} product{data.total === 1 ? '' : 's'}
              </p>
              <div className={cn('transition-opacity', isPlaceholderData && 'opacity-50')}>
                <ProductList products={data.items} />
              </div>
              <Pagination
                page={page}
                pageSize={pageSize}
                total={data.total}
                onPageChange={handlePageChange}
              />
            </>
          )}
        </section>
      </div>
    </div>
  )
}
