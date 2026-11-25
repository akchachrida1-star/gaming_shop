import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useAuth } from '../../auth/hooks/useAuth'
import { mergeGuestCart } from '../api/mergeGuestCart'
import { cartKeys } from './cartKeys'

/**
 * Moves the guest cart into the account right after login.
 *
 * It is a query (not an effect) on purpose: TanStack Query de-duplicates it, so React
 * StrictMode's double render or two components using it can never merge twice
 * (which would double the quantities).
 */
export function useGuestCartMerge() {
  const { user } = useAuth()
  const queryClient = useQueryClient()
  const userId = user?.id

  return useQuery({
    queryKey: cartKeys.merge(userId ?? 0),
    queryFn: async () => {
      const result = await mergeGuestCart()
      if (result.merged > 0) {
        await queryClient.invalidateQueries({ queryKey: cartKeys.server() })
      }
      return result
    },
    enabled: userId !== undefined,
    staleTime: Infinity,
    retry: false,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
  })
}
