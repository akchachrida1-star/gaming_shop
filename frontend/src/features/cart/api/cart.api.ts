import { api } from '../../../lib/axios'
import type { AddCartItemPayload, ServerCart } from '../types/cart.types'

// Every cart endpoint answers with the whole updated cart, so the UI never has to refetch.

export async function getCart(): Promise<ServerCart> {
  const { data } = await api.get<ServerCart>('/cart')
  return data
}

/** Adding a product that is already in the cart increases its quantity. */
export async function addCartItem(payload: AddCartItemPayload): Promise<ServerCart> {
  const { data } = await api.post<ServerCart>('/cart/items', payload)
  return data
}

export async function updateCartItem(itemId: number, quantity: number): Promise<ServerCart> {
  const { data } = await api.patch<ServerCart>(`/cart/items/${itemId}`, { quantity })
  return data
}

export async function removeCartItem(itemId: number): Promise<ServerCart> {
  const { data } = await api.delete<ServerCart>(`/cart/items/${itemId}`)
  return data
}

export async function clearCart(): Promise<ServerCart> {
  const { data } = await api.delete<ServerCart>('/cart')
  return data
}
