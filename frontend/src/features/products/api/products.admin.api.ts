import { api } from '../../../lib/axios'
import { cleanParams } from '../../../lib/utils'
import type { Page } from '../../../types/common.types'
import type {
  GameDetail,
  GameDetailPayload,
  ProductDetail,
  ProductImage,
  ProductImagePayload,
  ProductImageUpdatePayload,
  ProductListParams,
  ProductPayload,
  ProductSummary,
} from '../types/product.types'

// ---- products (the list/detail variants include inactive products) ----

export async function getAdminProducts(params: ProductListParams): Promise<Page<ProductSummary>> {
  const { data } = await api.get<Page<ProductSummary>>('/admin/products', {
    params: cleanParams(params),
  })
  return data
}

export async function getAdminProduct(id: number): Promise<ProductDetail> {
  const { data } = await api.get<ProductDetail>(`/admin/products/${id}`)
  return data
}

export async function createProduct(payload: ProductPayload): Promise<ProductDetail> {
  const { data } = await api.post<ProductDetail>('/products', payload)
  return data
}

export async function updateProduct(
  id: number,
  payload: Partial<ProductPayload>,
): Promise<ProductDetail> {
  const { data } = await api.patch<ProductDetail>(`/products/${id}`, payload)
  return data
}

export async function deleteProduct(id: number): Promise<void> {
  await api.delete(`/products/${id}`)
}

// ---- images (URLs only: the backend has no upload endpoint) ----

export async function addProductImage(
  productId: number,
  payload: ProductImagePayload,
): Promise<ProductImage> {
  const { data } = await api.post<ProductImage>(`/products/${productId}/images`, payload)
  return data
}

export interface ImageUploadOptions {
  alt_text: string | null
  is_primary: boolean
  display_order: number
}

/** multipart/form-data: Axios sets the Content-Type (with its boundary) by itself for FormData. */
export async function uploadProductImage(
  productId: number,
  file: File,
  options: ImageUploadOptions,
): Promise<ProductImage> {
  const form = new FormData()
  form.append('file', file)
  if (options.alt_text) form.append('alt_text', options.alt_text)
  form.append('is_primary', String(options.is_primary))
  form.append('display_order', String(options.display_order))
  const { data } = await api.post<ProductImage>(`/products/${productId}/images/upload`, form)
  return data
}

export async function updateProductImage(
  productId: number,
  imageId: number,
  payload: ProductImageUpdatePayload,
): Promise<ProductImage> {
  const { data } = await api.patch<ProductImage>(
    `/products/${productId}/images/${imageId}`,
    payload,
  )
  return data
}

export async function deleteProductImage(productId: number, imageId: number): Promise<void> {
  await api.delete(`/products/${productId}/images/${imageId}`)
}

// ---- game details (one optional record per product) ----

export async function createGameDetail(
  productId: number,
  payload: GameDetailPayload,
): Promise<GameDetail> {
  const { data } = await api.post<GameDetail>('/game-details', { product_id: productId, ...payload })
  return data
}

export async function updateGameDetail(
  productId: number,
  payload: Partial<GameDetailPayload>,
): Promise<GameDetail> {
  const { data } = await api.patch<GameDetail>(`/game-details/${productId}`, payload)
  return data
}

export async function deleteGameDetail(productId: number): Promise<void> {
  await api.delete(`/game-details/${productId}`)
}
