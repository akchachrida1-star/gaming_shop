import { useMutation, useQueryClient } from '@tanstack/react-query'
import { productKeys } from '../../products/hooks/useProducts'
import { createPlatform, deletePlatform, updatePlatform } from '../api/platforms.api'
import type { PlatformPayload } from '../types/platform.types'

function useRefresh() {
  const queryClient = useQueryClient()
  return () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: ['platforms'] }),
      queryClient.invalidateQueries({ queryKey: productKeys.all }),
    ])
}

export function useCreatePlatform() {
  const refresh = useRefresh()
  return useMutation({ mutationFn: (payload: PlatformPayload) => createPlatform(payload), onSuccess: refresh })
}

export function useUpdatePlatform() {
  const refresh = useRefresh()
  return useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: PlatformPayload }) => updatePlatform(id, payload),
    onSuccess: refresh,
  })
}

export function useDeletePlatform() {
  const refresh = useRefresh()
  return useMutation({ mutationFn: (id: number) => deletePlatform(id), onSuccess: refresh })
}
