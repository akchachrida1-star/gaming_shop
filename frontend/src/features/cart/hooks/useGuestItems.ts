import { useSyncExternalStore } from 'react'
import { getGuestItems, subscribeGuestCart } from '../storage/guestCart'
import type { GuestCartItem } from '../types/cart.types'

/** The guest cart from localStorage, live-updating. */
export function useGuestItems(): GuestCartItem[] {
  return useSyncExternalStore(subscribeGuestCart, getGuestItems)
}
