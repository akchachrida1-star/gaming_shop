import { api } from '../../../lib/axios'
import { cleanParams } from '../../../lib/utils'
import type { Page } from '../../../types/common.types'
import type { ProductDetail, ProductListParams, ProductSummary } from '../types/product.types'

export async function getProducts(params: ProductListParams): Promise<Page<ProductSummary>> {
  const { data } = await api.get<Page<ProductSummary>>('/products', {
    params: cleanParams(params),
  })
  return data
}

export async function getProduct(id: number): Promise<ProductDetail> {
  const { data } = await api.get<ProductDetail>(`/products/${id}`)
  return data
}
