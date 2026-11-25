import { useEffect } from 'react'
import { useQueries, useQuery } from '@tanstack/react-query'
import { isAxiosError } from 'axios'
import { useAuth } from '../../auth/hooks/useAuth'
import { getProduct } from '../../products/api/products.api'
import { productKeys } from '../../products/hooks/useProducts'
import { getCart } from '../api/cart.api'
import { removeGuestItem } from '../storage/guestCart'
import type { CartLine, CartView, ServerCartItem } from '../types/cart.types'
import { lineSubtotal, sumMoney } from '../utils'
import { cartKeys } from './cartKeys'
import { useGuestItems } from './useGuestItems'

function serverLine(item: ServerCartItem): CartLine {
  return {
    key: `item-${item.id}`,
    productId: item.product_id,
    itemId: item.id,
    quantity: item.quantity,
    product: item.product,
    subtotal: item.subtotal,
  }
}

const isNotFound = (error: unknown) => isAxiosError(error) && error.response?.status === 404

/**
 * The cart for the CURRENT visitor, in one shape:
 *  - logged in -> GET /cart (the API computes totals)
 *  - guest     -> ids from localStorage + product details from the API, totals computed here
 * Components never need to know which one it is.
 */
export function useCart(): CartView {
  const { isAuthenticated, isLoading: authLoading } = useAuth()
  const guestItems = useGuestItems()

  const server = useQuery({
    queryKey: cartKeys.server(),
    queryFn: getCart,
    enabled: isAuthenticated,
  })

  // One (cached) product query per guest item: prices always come fresh from the API
  const guestProducts = useQueries({
    queries: guestItems.map((item) => ({
      queryKey: productKeys.detail(item.product_id),
      queryFn: () => getProduct(item.product_id),
      enabled: !isAuthenticated && !authLoading,
      retry: false,
    })),
  })

  // A product that no longer exists must not stay in the guest cart forever
  const goneIds = guestItems
    .filter((_, index) => isNotFound(guestProducts[index]?.error))
    .map((item) => item.product_id)
    .join(',')
  useEffect(() => {
    if (goneIds) goneIds.split(',').forEach((id) => removeGuestItem(Number(id)))
  }, [goneIds])

  if (authLoading) {
    return { lines: [], totalItems: 0, totalAmount: '0.00', isLoading: true, isError: false, error: null }
  }

  if (isAuthenticated) {
    const cart = server.data
    return {
      lines: cart?.items.map(serverLine) ?? [],
      totalItems: cart?.total_items ?? 0,
      totalAmount: cart?.total_amount ?? '0.00',
      isLoading: server.isPending,
      isError: server.isError,
      error: server.error,
    }
  }

  const lines = guestItems.flatMap((item, index): CartLine[] => {
    const product = guestProducts[index]?.data
    if (!product) return []
    return [
      {
        key: `product-${item.product_id}`,
        productId: item.product_id,
        quantity: item.quantity,
        product,
        subtotal: lineSubtotal(product.price, item.quantity),
      },
    ]
  })
  const failed = guestProducts.find((query) => query.isError && !isNotFound(query.error))

  return {
    lines,
    totalItems: lines.reduce((sum, line) => sum + line.quantity, 0),
    totalAmount: sumMoney(lines.map((line) => line.subtotal)),
    isLoading: guestProducts.some((query) => query.isPending),
    isError: failed !== undefined,
    error: failed?.error ?? null,
  }
}
