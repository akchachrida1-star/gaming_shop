import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { getAdminProduct, getAdminProducts } from '../api/products.admin.api'
import type { ProductListParams } from '../types/product.types'
import { productKeys } from './useProducts'

export function useAdminProducts(params: ProductListParams) {
  return useQuery({
    queryKey: productKeys.adminList(params),
    queryFn: () => getAdminProducts(params),
    placeholderData: keepPreviousData,
  })
}

export function useAdminProduct(id: number | undefined) {
  return useQuery({
    queryKey: productKeys.adminDetail(id ?? 0),
    queryFn: () => getAdminProduct(id as number),
    enabled: id !== undefined && Number.isInteger(id) && id > 0,
  })
}
