import { Link, useSearchParams } from 'react-router-dom'
import { Button } from '../components/ui/Button'
import { ErrorMessage } from '../components/ui/ErrorMessage'
import { Input } from '../components/ui/Input'
import { Pagination } from '../components/ui/Pagination'
import { Select } from '../components/ui/Select'
import { PageLoader } from '../components/ui/Spinner'
import { OrderStatusBadge } from '../features/orders/components/StatusBadge'
import { useAdminOrders } from '../features/orders/hooks/useAdminOrders'
import type { OrderStatus } from '../features/orders/types/order.types'
import { formatDateTime, ORDER_STATUS_LABEL, ORDER_STATUSES } from '../features/orders/utils'
import { formatPrice, getErrorMessage } from '../lib/utils'

const PAGE_SIZE = 20

export function AdminOrdersPage() {
  const [params, setParams] = useSearchParams()
  const page = Math.max(1, Number(params.get('page')) || 1)
  const q = params.get('q') ?? ''
  const rawStatus = params.get('status')
  const status = ORDER_STATUSES.find((s) => s === rawStatus) as OrderStatus | undefined

  const { data, isPending, isError, error } = useAdminOrders({
    status,
    q: q || undefined,
    skip: (page - 1) * PAGE_SIZE,
    limit: PAGE_SIZE,
  })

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

  return (
    <div>
      <h1 className="mb-6 text-3xl font-bold">Orders</h1>

      <div className="mb-4 grid gap-3 rounded-card border border-border bg-surface p-4 shadow-card sm:grid-cols-[1fr_13rem]">
        <form onSubmit={handleSearch} key={q} className="flex items-end gap-2">
          <div className="min-w-0 flex-1">
            <Input label="Search" name="q" defaultValue={q} placeholder="Order number, customer name or email" />
          </div>
          <Button type="submit" variant="secondary">
            Search
          </Button>
        </form>
        <Select label="Status" value={status ?? ''} onChange={(e) => setFilter('status', e.target.value)}>
          <option value="">All statuses</option>
          {ORDER_STATUSES.map((s) => (
            <option key={s} value={s}>
              {ORDER_STATUS_LABEL[s]}
            </option>
          ))}
        </Select>
      </div>

      {isPending && <PageLoader />}
      {isError && <ErrorMessage message={getErrorMessage(error)} />}
      {data && (
        <>
          <p className="mb-2 text-sm text-text-secondary">{data.total} orders</p>
          {data.items.length === 0 ? (
            <div className="rounded-card border border-dashed border-border-strong bg-surface py-12 text-center text-text-secondary">
              No order matches.
            </div>
          ) : (
            <ul className="space-y-3">
              {data.items.map((order) => (
                <li key={order.id}>
                  <Link
                    to={`/admin/orders/${order.id}`}
                    className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 rounded-card border border-border bg-surface p-4 shadow-card transition-colors hover:border-primary"
                  >
                    <div>
                      <p className="font-semibold">{order.order_number}</p>
                      <p className="text-sm text-text-secondary">{formatDateTime(order.created_at)}</p>
                    </div>
                    <div className="flex items-center gap-4">
                      <OrderStatusBadge status={order.status} />
                      <p className="min-w-24 text-right font-bold">{formatPrice(order.total_amount)}</p>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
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
