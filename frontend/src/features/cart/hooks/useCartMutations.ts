import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useAuth } from '../../auth/hooks/useAuth'
import { addCartItem, clearCart, removeCartItem, updateCartItem } from '../api/cart.api'
import {
  addGuestItem,
  clearGuestCart,
  removeGuestItem,
  setGuestQuantity,
} from '../storage/guestCart'
import type { CartLine, ServerCart, StockInfo } from '../types/cart.types'
import { cartKeys } from './cartKeys'

/*
 * Every mutation works for both kinds of visitor:
 *  - logged in -> call the API and put the returned cart straight into the cache
 *  - guest     -> change localStorage (the UI re-renders through useSyncExternalStore)
 * The stock rules are the same: guests get the same message the API would send.
 */

function useCacheServerCart() {
  const queryClient = useQueryClient()
  return (cart: ServerCart | undefined) => {
    if (cart) queryClient.setQueryData(cartKeys.server(), cart)
  }
}

function requireItemId(line: CartLine): number {
  if (line.itemId === undefined) throw new Error('This cart line has no server id')
  return line.itemId
}

export function useAddToCart() {
  const { isAuthenticated } = useAuth()
  const cache = useCacheServerCart()

  return useMutation({
    mutationFn: async ({ product, quantity }: { product: StockInfo; quantity: number }) => {
      if (isAuthenticated) {
        return addCartItem({ product_id: product.id, quantity })
      }
      addGuestItem(product, quantity)
      return undefined
    },
    onSuccess: cache,
  })
}

export function useSetCartQuantity() {
  const { isAuthenticated } = useAuth()
  const cache = useCacheServerCart()

  return useMutation({
    mutationFn: async ({ line, quantity }: { line: CartLine; quantity: number }) => {
      if (isAuthenticated) {
        return updateCartItem(requireItemId(line), quantity)
      }
      setGuestQuantity(line.product, quantity)
      return undefined
    },
    onSuccess: cache,
  })
}

export function useRemoveFromCart() {
  const { isAuthenticated } = useAuth()
  const cache = useCacheServerCart()

  return useMutation({
    mutationFn: async (line: CartLine) => {
      if (isAuthenticated) {
        return removeCartItem(requireItemId(line))
      }
      removeGuestItem(line.productId)
      return undefined
    },
    onSuccess: cache,
  })
}

export function useClearCart() {
  const { isAuthenticated } = useAuth()
  const cache = useCacheServerCart()

  return useMutation({
    mutationFn: async () => {
      if (isAuthenticated) {
        return clearCart()
      }
      clearGuestCart()
      return undefined
    },
    onSuccess: cache,
  })
}
