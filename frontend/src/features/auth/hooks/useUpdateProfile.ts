import { useMutation, useQueryClient } from '@tanstack/react-query'
import { updateMe } from '../api/auth.api'
import type { UpdateProfilePayload } from '../types/auth.types'
import { ME_KEY } from './authKeys'

/** Saves the profile and puts the fresh user in the cache: the navbar updates at once. */
export function useUpdateProfile() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (payload: UpdateProfilePayload) => updateMe(payload),
    onSuccess: (user) => queryClient.setQueryData(ME_KEY, user),
  })
}
