import { useQuery } from '@tanstack/react-query'
import { useAuth } from '../../auth/hooks/useAuth'
import { getCart } from '../api/cart.api'
import { cartKeys } from './cartKeys'
import { useGuestItems } from './useGuestItems'

/** Number of items for the navbar badge. Cheap: a guest needs no network call at all. */
export function useCartCount(): number {
  const { isAuthenticated } = useAuth()
  const guestItems = useGuestItems()

  const serverCount = useQuery({
    queryKey: cartKeys.server(),
    queryFn: getCart,
    enabled: isAuthenticated,
    select: (cart) => cart.total_items,
  })

  if (isAuthenticated) return serverCount.data ?? 0
  return guestItems.reduce((sum, item) => sum + item.quantity, 0)
}
