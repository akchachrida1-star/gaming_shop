import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { getMyOrder, getMyOrders } from '../api/orders.api'
import { orderKeys } from './orderKeys'

export function useMyOrders(skip: number, limit: number) {
  return useQuery({
    queryKey: orderKeys.list(skip, limit),
    queryFn: () => getMyOrders({ skip, limit }),
    placeholderData: keepPreviousData,
  })
}

export function useMyOrder(orderId: number) {
  return useQuery({
    queryKey: orderKeys.detail(orderId),
    queryFn: () => getMyOrder(orderId),
    enabled: Number.isInteger(orderId) && orderId > 0,
  })
}
