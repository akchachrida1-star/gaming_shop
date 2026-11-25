import { Link, useSearchParams } from 'react-router-dom'
import { Button } from '../components/ui/Button'
import { buttonStyles } from '../components/ui/button-styles'
import { ErrorMessage } from '../components/ui/ErrorMessage'
import { Input } from '../components/ui/Input'
import { Pagination } from '../components/ui/Pagination'
import { Select } from '../components/ui/Select'
import { PageLoader } from '../components/ui/Spinner'
import { useBrands } from '../features/brands/hooks/useBrands'
import { useCategoryTree } from '../features/categories/hooks/useCategories'
import { flattenCategoryTree } from '../features/categories/utils'
import { ProductPicture } from '../features/products/components/ProductPicture'
import { useAdminProducts } from '../features/admin/products/hooks/useAdminProducts'
import { useDeleteProduct } from '../features/admin/products/hooks/useProductMutations'
import { getPrimaryImage } from '../features/products/utils'
import { formatPrice, getErrorMessage } from '../lib/utils'

const PAGE_SIZE = 20

export function AdminProductsPage() {
  const [params, setParams] = useSearchParams()
  const page = Math.max(1, Number(params.get('page')) || 1)
  const q = params.get('q') ?? ''
  const categoryId = params.get('category_id') ?? ''
  const brandId = params.get('brand_id') ?? ''

  const { data: tree = [] } = useCategoryTree()
  const { data: brands = [] } = useBrands()
  const categories = flattenCategoryTree(tree)
  const remove = useDeleteProduct()

  const { data, isPending, isError, error } = useAdminProducts({
    q: q || undefined,
    category_id: categoryId ? Number(categoryId) : undefined,
    brand_id: brandId ? Number(brandId) : undefined,
    skip: (page - 1) * PAGE_SIZE,
    limit: PAGE_SIZE,
  })

  /** Change one filter and go back to page 1. */
  function setFilter(key: string, value: string) {
    const next = new URLSearchParams(params)
    if (value) next.set(key, value)
    else next.delete(key)
    next.delete('page')
    setParams(next)
  }

  function handleSearch(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    setFilter('q', String(new FormData(event.currentTarget).get('q') ?? '').trim())
  }

  function handleDelete(id: number, name: string) {
    if (window.confirm(`Delete "${name}" for good? Past orders keep their own copy of it.\nTo only hide it from the shop, deactivate it instead.`)) {
      remove.mutate(id)
    }
  }

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-bold">Products</h1>
        <Link to="/admin/products/new" className={buttonStyles()}>
          New product
        </Link>
      </div>

      <div className="mb-4 grid gap-3 rounded-card border border-border bg-surface p-4 shadow-card sm:grid-cols-[1fr_12rem_12rem]">
        <form onSubmit={handleSearch} key={q} className="flex items-end gap-2">
          <div className="flex-1">
            <Input label="Search" name="q" defaultValue={q} placeholder="Name or SKU" />
          </div>
          <Button type="submit" variant="secondary">
            Search
          </Button>
        </form>
        <Select label="Category" value={categoryId} onChange={(e) => setFilter('category_id', e.target.value)}>
          <option value="">All categories</option>
          {categories.map((category) => (
            <option key={category.id} value={category.id}>
              {'  '.repeat(category.depth)}
              {category.name}
            </option>
          ))}
        </Select>
        <Select label="Brand" value={brandId} onChange={(e) => setFilter('brand_id', e.target.value)}>
          <option value="">All brands</option>
          {brands.map((brand) => (
            <option key={brand.id} value={brand.id}>
              {brand.name}
            </option>
          ))}
        </Select>
      </div>

      {remove.isError && (
        <div className="mb-4">
          <ErrorMessage message={getErrorMessage(remove.error)} />
        </div>
      )}

      {isPending && <PageLoader />}
      {isError && <ErrorMessage message={getErrorMessage(error)} />}
      {data && (
        <>
          <p className="mb-2 text-sm text-text-secondary">{data.total} products</p>
          {data.items.length === 0 ? (
            <div className="rounded-card border border-dashed border-border-strong bg-surface py-12 text-center text-text-secondary">
              No product matches.
            </div>
          ) : (
            <div className="overflow-x-auto rounded-card border border-border bg-surface shadow-card">
              <table className="w-full min-w-[40rem] text-left text-sm">
                <thead className="border-b border-border bg-surface-muted text-xs uppercase text-text-secondary">
                  <tr>
                    <th className="px-4 py-3">Product</th>
                    <th className="px-4 py-3">Price</th>
                    <th className="px-4 py-3">Stock</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {data.items.map((product) => {
                    const image = getPrimaryImage(product.images)
                    return (
                      <tr key={product.id}>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-3">
                            <ProductPicture
                              url={image?.image_url}
                              alt=""
                              className="h-12 w-12 shrink-0 rounded-lg"
                            />
                            <div className="min-w-0">
                              <p className="truncate font-medium">{product.name}</p>
                              <p className="text-xs text-text-secondary">SKU {product.sku}</p>
                            </div>
                          </div>
                        </td>
                        <td className="whitespace-nowrap px-4 py-3">{formatPrice(product.price)}</td>
                        <td
                          className={
                            'px-4 py-3 font-medium ' +
                            (product.stock_quantity === 0 ? 'text-danger-text' : '')
                          }
                        >
                          {product.stock_quantity}
                        </td>
                        <td className="px-4 py-3">
                          <span
                            className={
                              'inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ' +
                              (product.is_active
                                ? 'bg-success-soft text-success-text'
                                : 'bg-surface-muted text-text-secondary')
                            }
                          >
                            {product.is_active ? 'Active' : 'Hidden'}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex justify-end gap-2">
                            <Link
                              to={`/admin/products/${product.id}`}
                              className={buttonStyles({ variant: 'secondary', size: 'sm' })}
                              aria-label={`Edit ${product.name}`}
                            >
                              Edit
                            </Link>
                            <Button
                              size="sm"
                              variant="danger"
                              disabled={remove.isPending}
                              aria-label={`Delete ${product.name}`}
                              onClick={() => handleDelete(product.id, product.name)}
                            >
                              Delete
                            </Button>
                          </div>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
          <div className="mt-6">
            <Pagination
              page={page}
              pageSize={PAGE_SIZE}
              total={data.total}
              onPageChange={(next) => {
                const nextParams = new URLSearchParams(params)
                if (next > 1) nextParams.set('page', String(next))
                else nextParams.delete('page')
                setParams(nextParams)
              }}
            />
          </div>
        </>
      )}
    </div>
  )
}
