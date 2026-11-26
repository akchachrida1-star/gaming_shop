import { useMutation, useQueryClient } from '@tanstack/react-query'
import { productKeys } from '../../products/hooks/useProducts'
import { createCategory, deleteCategory, updateCategory } from '../api/categories.api'
import type { CategoryPayload } from '../types/category.types'

/** Menus, filters and product pages all show category names: refresh them together. */
function useRefresh() {
  const queryClient = useQueryClient()
  return () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: ['categories'] }),
      queryClient.invalidateQueries({ queryKey: productKeys.all }),
    ])
}

export function useCreateCategory() {
  const refresh = useRefresh()
  return useMutation({ mutationFn: (payload: CategoryPayload) => createCategory(payload), onSuccess: refresh })
}

export function useUpdateCategory() {
  const refresh = useRefresh()
  return useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: CategoryPayload }) => updateCategory(id, payload),
    onSuccess: refresh,
  })
}

export function useDeleteCategory() {
  const refresh = useRefresh()
  return useMutation({ mutationFn: (id: number) => deleteCategory(id), onSuccess: refresh })
}
