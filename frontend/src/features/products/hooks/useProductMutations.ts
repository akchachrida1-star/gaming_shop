import { useMutation, useQueryClient } from '@tanstack/react-query'
import {
  addProductImage,
  createGameDetail,
  createProduct,
  deleteGameDetail,
  deleteProduct,
  deleteProductImage,
  updateGameDetail,
  updateProduct,
  updateProductImage,
  uploadProductImage,
  type ImageUploadOptions,
} from '../api/products.admin.api'
import type {
  GameDetailPayload,
  ProductImagePayload,
  ProductImageUpdatePayload,
  ProductPayload,
} from '../types/product.types'
import { productKeys } from './useProducts'

/** Any product change can affect the public catalog, the admin lists and the detail pages. */
function useInvalidateProducts() {
  const queryClient = useQueryClient()
  return () => queryClient.invalidateQueries({ queryKey: productKeys.all })
}

export function useCreateProduct() {
  const invalidate = useInvalidateProducts()
  return useMutation({
    mutationFn: (payload: ProductPayload) => createProduct(payload),
    onSuccess: invalidate,
  })
}

export function useUpdateProduct() {
  const invalidate = useInvalidateProducts()
  return useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: Partial<ProductPayload> }) =>
      updateProduct(id, payload),
    onSuccess: invalidate,
  })
}

export function useDeleteProduct() {
  const invalidate = useInvalidateProducts()
  return useMutation({ mutationFn: (id: number) => deleteProduct(id), onSuccess: invalidate })
}

export function useAddProductImage() {
  const invalidate = useInvalidateProducts()
  return useMutation({
    mutationFn: ({ productId, payload }: { productId: number; payload: ProductImagePayload }) =>
      addProductImage(productId, payload),
    onSuccess: invalidate,
  })
}

export function useUploadProductImage() {
  const invalidate = useInvalidateProducts()
  return useMutation({
    mutationFn: (v: { productId: number; file: File; options: ImageUploadOptions }) =>
      uploadProductImage(v.productId, v.file, v.options),
    onSuccess: invalidate,
  })
}

export function useUpdateProductImage() {
  const invalidate = useInvalidateProducts()
  return useMutation({
    mutationFn: (v: { productId: number; imageId: number; payload: ProductImageUpdatePayload }) =>
      updateProductImage(v.productId, v.imageId, v.payload),
    onSuccess: invalidate,
  })
}

export function useDeleteProductImage() {
  const invalidate = useInvalidateProducts()
  return useMutation({
    mutationFn: ({ productId, imageId }: { productId: number; imageId: number }) =>
      deleteProductImage(productId, imageId),
    onSuccess: invalidate,
  })
}

/** Create the game record the first time, update it afterwards. */
export function useSaveGameDetail() {
  const invalidate = useInvalidateProducts()
  return useMutation({
    mutationFn: ({
      productId,
      exists,
      payload,
    }: {
      productId: number
      exists: boolean
      payload: GameDetailPayload
    }) => (exists ? updateGameDetail(productId, payload) : createGameDetail(productId, payload)),
    onSuccess: invalidate,
  })
}

export function useDeleteGameDetail() {
  const invalidate = useInvalidateProducts()
  return useMutation({
    mutationFn: (productId: number) => deleteGameDetail(productId),
    onSuccess: invalidate,
  })
}
