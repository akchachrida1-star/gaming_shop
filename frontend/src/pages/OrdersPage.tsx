import { Link, useSearchParams } from 'react-router-dom'
import { buttonStyles } from '../components/ui/button-styles'
import { ErrorMessage } from '../components/ui/ErrorMessage'
import { Pagination } from '../components/ui/Pagination'
import { PageLoader } from '../components/ui/Spinner'
import { OrderStatusBadge } from '../features/orders/components/StatusBadge'
import { useMyOrders } from '../features/orders/hooks/useOrders'
import { formatDateTime } from '../features/orders/utils'
import { formatPrice, getErrorMessage } from '../lib/utils'

const PAGE_SIZE = 10

export function OrdersPage() {
  const [params, setParams] = useSearchParams()
  const page = Math.max(1, Number(params.get('page')) || 1)
  const { data, isPending, isError, error } = useMyOrders((page - 1) * PAGE_SIZE, PAGE_SIZE)

  if (isPending) return <PageLoader />
  if (isError) return <ErrorMessage message={getErrorMessage(error)} />

  return (
    <div>
      <h1 className="mb-6 text-3xl font-bold">My orders</h1>

      {data.items.length === 0 ? (
        <div className="rounded-card border border-dashed border-border-strong bg-surface py-16 text-center">
          <p className="text-lg font-semibold">No orders yet</p>
          <p className="mt-1 text-text-secondary">Your purchases will show up here.</p>
          <Link to="/products" className={buttonStyles({ className: 'mt-6' })}>
            Browse products
          </Link>
        </div>
      ) : (
        <>
          <ul className="space-y-3">
            {data.items.map((order) => (
              <li key={order.id}>
                <Link
                  to={`/orders/${order.id}`}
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
          <div className="mt-6">
            <Pagination
              page={page}
              pageSize={PAGE_SIZE}
              total={data.total}
              onPageChange={(next) => setParams(next > 1 ? { page: String(next) } : {})}
            />
          </div>
        </>
      )}
    </div>
  )
}
