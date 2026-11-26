import { useMutation, useQueryClient } from '@tanstack/react-query'
import { productKeys } from '../../products/hooks/useProducts'
import { createBrand, deleteBrand, updateBrand } from '../api/brands.api'
import type { BrandPayload } from '../types/brand.types'

function useRefresh() {
  const queryClient = useQueryClient()
  return () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: ['brands'] }),
      queryClient.invalidateQueries({ queryKey: productKeys.all }),
    ])
}

export function useCreateBrand() {
  const refresh = useRefresh()
  return useMutation({ mutationFn: (payload: BrandPayload) => createBrand(payload), onSuccess: refresh })
}

export function useUpdateBrand() {
  const refresh = useRefresh()
  return useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: BrandPayload }) => updateBrand(id, payload),
    onSuccess: refresh,
  })
}

export function useDeleteBrand() {
  const refresh = useRefresh()
  return useMutation({ mutationFn: (id: number) => deleteBrand(id), onSuccess: refresh })
}
