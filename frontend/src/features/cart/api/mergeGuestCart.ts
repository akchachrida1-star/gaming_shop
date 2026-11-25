import { isAxiosError } from 'axios'
import { getErrorMessage } from '../../../lib/utils'
import { getGuestItems, removeGuestItem } from '../storage/guestCart'
import type { MergeResult } from '../types/cart.types'
import { addCartItem } from './cart.api'

/**
 * Moves the guest cart into the logged-in user's server cart.
 * Quantities add up with what is already there (the API does that).
 * One request at a time: the first call may create the cart.
 */
export async function mergeGuestCart(): Promise<MergeResult> {
  const result: MergeResult = { merged: 0, skipped: [] }

  for (const item of getGuestItems()) {
    try {
      await addCartItem({ product_id: item.product_id, quantity: item.quantity })
      result.merged += 1
    } catch (error) {
      // Network failure or expired session: stop and keep the rest for the next try
      if (!isAxiosError(error) || !error.response || error.response.status === 401) {
        throw error
      }
      // The API refused this one (out of stock, product gone...): report it, don't retry forever
      result.skipped.push({ productId: item.product_id, message: getErrorMessage(error) })
    }
    removeGuestItem(item.product_id)
  }
  return result
}
