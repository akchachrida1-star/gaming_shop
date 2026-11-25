import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { getProduct, getProducts } from '../../../products/api/products.api'
import type { ProductListParams } from '../types/product.types'

/** One place for query keys, so cache invalidation later stays easy and typo-proof. */
export const productKeys = {
  all: ['products'] as const,
  lists: () => [...productKeys.all, 'list'] as const,
  list: (params: ProductListParams) => [...productKeys.lists(), params] as const,
  details: () => [...productKeys.all, 'detail'] as const,
  detail: (id: number) => [...productKeys.details(), id] as const,
  // admin views (include inactive products). Under `all`, so any product change refreshes everything.
  adminLists: () => [...productKeys.all, 'admin-list'] as const,
  adminList: (params: ProductListParams) => [...productKeys.adminLists(), params] as const,
  adminDetail: (id: number) => [...productKeys.all, 'admin-detail', id] as const,
}

export function useProducts(params: ProductListParams) {
  return useQuery({
    queryKey: productKeys.list(params),
    queryFn: () => getProducts(params),
    // keep showing the previous page while the next one loads (no flicker)
    placeholderData: keepPreviousData,
  })
}

export function useProduct(id: number) {
  return useQuery({
    queryKey: productKeys.detail(id),
    queryFn: () => getProduct(id),
    enabled: Number.isFinite(id),
  })
}
