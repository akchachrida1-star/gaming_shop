import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Button } from '../components/ui/Button'
import { ErrorMessage } from '../components/ui/ErrorMessage'
import { Input } from '../components/ui/Input'
import { Pagination } from '../components/ui/Pagination'
import { PageLoader } from '../components/ui/Spinner'
import { ProductPicture } from '../features/products/components/ProductPicture'
import { useAdminProducts } from '../features/admin/products/hooks/useAdminProducts'
import { useUpdateProduct } from '../features/admin/products/hooks/useProductMutations'
import type { ProductSummary } from '../features/products/types/product.types'
import { getPrimaryImage } from '../features/products/utils'
import { getErrorMessage } from '../lib/utils'

const PAGE_SIZE = 20
/** At or under this many units a product is flagged "low". */
const LOW_STOCK = 5

function StockRow({ product }: { product: ProductSummary }) {
  const update = useUpdateProduct()
  const [value, setValue] = useState(String(product.stock_quantity))
  const valid = /^\d+$/.test(value.trim())
  const changed = valid && Number(value) !== product.stock_quantity
  const image = getPrimaryImage(product.images)

  return (
    <tr>
      <td className="px-4 py-3">
        <div className="flex items-center gap-3">
          <ProductPicture url={image?.image_url} alt="" className="h-10 w-10 shrink-0 rounded-lg" />
          <div className="min-w-0">
            <p className="truncate font-medium">{product.name}</p>
            <p className="text-xs text-text-secondary">SKU {product.sku}</p>
          </div>
        </div>
      </td>
      <td className="px-4 py-3">
        {product.stock_quantity === 0 ? (
          <span className="rounded-full bg-danger-soft px-2.5 py-0.5 text-xs font-semibold text-danger-text">
            Out of stock
          </span>
        ) : product.stock_quantity <= LOW_STOCK ? (
          <span className="rounded-full bg-warning-soft px-2.5 py-0.5 text-xs font-semibold text-warning-text">
            Low
          </span>
        ) : (
          <span className="text-xs text-text-secondary">OK</span>
        )}
      </td>
      <td className="px-4 py-3">
        <form
          className="flex items-center justify-end gap-2"
          onSubmit={(event) => {
            event.preventDefault()
            if (changed) update.mutate({ id: product.id, payload: { stock_quantity: Number(value) } })
          }}
        >
          <input
            aria-label={`Stock of ${product.name}`}
            inputMode="numeric"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            aria-invalid={!valid || undefined}
            className={
              'w-20 rounded-lg border bg-surface px-2 py-1.5 text-right text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/25 ' +
              (valid ? 'border-border-strong' : 'border-danger')
            }
          />
          <Button type="submit" size="sm" disabled={!changed} loading={update.isPending}>
            Save
          </Button>
        </form>
        {update.isError && (
          <p role="alert" className="mt-1 text-right text-xs text-danger-text">
            {getErrorMessage(update.error)}
          </p>
        )}
      </td>
    </tr>
  )
}

export function AdminInventoryPage() {
  const [params, setParams] = useSearchParams()
  const page = Math.max(1, Number(params.get('page')) || 1)
  const q = params.get('q') ?? ''
  const [lowOnly, setLowOnly] = useState(false)

  const { data, isPending, isError, error } = useAdminProducts({
    q: q || undefined,
    sort: 'name',
    skip: (page - 1) * PAGE_SIZE,
    limit: PAGE_SIZE,
  })

  function handleSearch(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    const value = String(new FormData(event.currentTarget).get('q') ?? '').trim()
    setParams(value ? { q: value } : {})
  }

  // the API has no stock filter: "low only" narrows the page being shown
  const rows = (data?.items ?? []).filter((p) => !lowOnly || p.stock_quantity <= LOW_STOCK)

  return (
    <div>
      <h1 className="mb-1 text-3xl font-bold">Inventory</h1>
      <p className="mb-6 text-sm text-text-secondary">
        Change a quantity and press Save. Products with {LOW_STOCK} units or fewer are flagged.
      </p>

      <div className="mb-4 flex flex-wrap items-end gap-4 rounded-card border border-border bg-surface p-4 shadow-card">
        <form onSubmit={handleSearch} key={q} className="flex min-w-0 flex-1 items-end gap-2">
          <div className="min-w-0 flex-1">
            <Input label="Search" name="q" defaultValue={q} placeholder="Name or SKU" />
          </div>
          <Button type="submit" variant="secondary">
            Search
          </Button>
        </form>
        <label className="flex items-center gap-2 pb-2 text-sm font-medium">
          <input
            type="checkbox"
            className="h-4 w-4 accent-primary"
            checked={lowOnly}
            onChange={(e) => setLowOnly(e.target.checked)}
          />
          Low or out of stock only (this page)
        </label>
      </div>

      {isPending && <PageLoader />}
      {isError && <ErrorMessage message={getErrorMessage(error)} />}
      {data && (
        <>
          {rows.length === 0 ? (
            <div className="rounded-card border border-dashed border-border-strong bg-surface py-12 text-center text-text-secondary">
              Nothing to show.
            </div>
          ) : (
            <div className="overflow-x-auto rounded-card border border-border bg-surface shadow-card">
              <table className="w-full min-w-[32rem] text-left text-sm">
                <thead className="border-b border-border bg-surface-muted text-xs uppercase text-text-secondary">
                  <tr>
                    <th className="px-4 py-3">Product</th>
                    <th className="px-4 py-3">Level</th>
                    <th className="px-4 py-3 text-right">Stock</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {rows.map((product) => (
                    // key includes the stored stock so the field resets after a save
                    <StockRow key={`${product.id}-${product.stock_quantity}`} product={product} />
                  ))}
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
