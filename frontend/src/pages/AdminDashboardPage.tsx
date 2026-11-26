import { Link } from 'react-router-dom'
import { ErrorMessage } from '../components/ui/ErrorMessage'
import { useAdminStats } from '../features/admin/hooks/useAdminStats'
import type { OrderStatus } from '../features/orders/types/order.types'
import { ORDER_STATUS_LABEL } from '../features/orders/utils'

interface StatCardProps {
  label: string
  value: number | undefined
  /** Cards without a destination are plain boxes. */
  to?: string
  alert?: boolean
}

function StatCard({ label, value, to, alert = false }: StatCardProps) {
  const content = (
    <>
      <p className="text-sm text-text-secondary">{label}</p>
      <p className={'mt-1 text-3xl font-bold ' + (alert && value ? 'text-warning-text' : '')}>
        {value ?? '…'}
      </p>
    </>
  )
  const box = 'rounded-card border border-border bg-surface p-5 shadow-card'
  return to ? (
    <Link to={to} className={box + ' transition-colors hover:border-primary'}>
      {content}
    </Link>
  ) : (
    <div className={box}>{content}</div>
  )
}

/** Steps that need the shop to act, in the order an order moves through them. */
const WORK: OrderStatus[] = ['pending', 'confirmed', 'processing', 'shipped']

export function AdminDashboardPage() {
  const stats = useAdminStats()

  return (
    <div className="space-y-8">
      <h1 className="text-3xl font-bold">Dashboard</h1>
      {stats.isError && <ErrorMessage message="Some figures could not be loaded." />}

      <section>
        <h2 className="mb-3 text-lg font-bold">Orders to handle</h2>
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {WORK.map((status) => (
            <StatCard
              key={status}
              label={ORDER_STATUS_LABEL[status]}
              value={stats.byStatus[status]}
              to={`/admin/orders?status=${status}`}
              alert={status === 'pending'}
            />
          ))}
        </div>
      </section>

      <section>
        <h2 className="mb-3 text-lg font-bold">Overview</h2>
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <StatCard label="All orders" value={stats.orderTotal} to="/admin/orders" />
          <StatCard label="Delivered" value={stats.byStatus.delivered} to="/admin/orders?status=delivered" />
          <StatCard label="Cancelled" value={stats.byStatus.cancelled} to="/admin/orders?status=cancelled" />
          <StatCard label="Products" value={stats.productTotal} to="/admin/products" />
          <StatCard label="Accounts" value={stats.userTotal} to="/admin/users" />
        </div>
        <p className="mt-3 text-xs text-text-secondary">
          Counts only: the API has no revenue or sales statistics yet.
        </p>
      </section>
    </div>
  )
}
