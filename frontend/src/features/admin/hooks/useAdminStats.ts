import { useQueries } from '@tanstack/react-query'
import { getAdminOrders } from '../../orders/api/orders.admin.api'
import { orderKeys } from '../../orders/hooks/orderKeys'
import { ORDER_STATUSES } from '../../orders/utils'
import type { OrderStatus } from '../../orders/types/order.types'
import { getAdminProducts } from '../../products/api/products.admin.api'
import { productKeys } from '../../products/hooks/useProducts'
import { getUsersTotal } from '../api/stats.api'

export interface AdminStats {
  orderTotal: number | undefined
  byStatus: Record<OrderStatus, number | undefined>
  productTotal: number | undefined
  userTotal: number | undefined
  isPending: boolean
  isError: boolean
}

export function useAdminStats(): AdminStats {
  const results = useQueries({
    queries: [
      {
        queryKey: orderKeys.adminList({ limit: 1 }),
        queryFn: () => getAdminOrders({ limit: 1 }),
      },
      ...ORDER_STATUSES.map((status) => ({
        queryKey: orderKeys.adminList({ status, limit: 1 }),
        queryFn: () => getAdminOrders({ status, limit: 1 }),
      })),
      {
        queryKey: productKeys.adminList({ limit: 1 }),
        queryFn: () => getAdminProducts({ limit: 1 }),
      },
      { queryKey: ['admin', 'users-total'], queryFn: getUsersTotal },
    ],
  })

  const totals = results.map((r) => {
    const data = r.data as { total: number } | number | undefined
    return typeof data === 'number' ? data : data?.total
  })
  const byStatus = Object.fromEntries(
    ORDER_STATUSES.map((status, index) => [status, totals[index + 1]]),
  ) as AdminStats['byStatus']

  return {
    orderTotal: totals[0],
    byStatus,
    productTotal: totals[ORDER_STATUSES.length + 1],
    userTotal: totals[ORDER_STATUSES.length + 2],
    isPending: results.some((r) => r.isPending),
    isError: results.some((r) => r.isError),
  }
}
