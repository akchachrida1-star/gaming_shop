import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useAuth } from '../../auth/hooks/useAuth'
import { cartKeys } from '../../cart/hooks/cartKeys'
import { clearGuestCart } from '../../cart/storage/guestCart'
import type { CartLine } from '../../cart/types/cart.types'
import { productKeys } from '../../products/hooks/useProducts'
import {
  cancelOrder,
  checkout,
  guestCheckout,
  payGuestOrder,
  payOrder,
  trackOrder,
} from '../api/orders.api'
import type {
  DeliveryInfo,
  Order,
  PaymentMethod,
  TrackOrderPayload,
} from '../types/order.types'
import { orderKeys } from './orderKeys'

export interface PlaceOrderInput {
  delivery: DeliveryInfo
  lines: CartLine[]
  method: PaymentMethod
}

export interface PlaceOrderResult {
  order: Order
  /** Set when the order exists but the payment record could not be created (retry from order page). */
  paymentError: unknown
}

/**
 * One call for both kinds of visitor:
 *  - logged in -> POST /orders/checkout (the server cart becomes the order and is emptied)
 *  - guest     -> POST /orders/guest-checkout with the items of the localStorage cart
 * Then the chosen payment method is registered. If only that second step fails the order is
 * NOT lost: the result carries the error so the confirmation page can offer a retry.
 */
export function usePlaceOrder() {
  const { isAuthenticated } = useAuth()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({ delivery, lines, method }: PlaceOrderInput): Promise<PlaceOrderResult> => {
      let order = isAuthenticated
        ? await checkout(delivery)
        : await guestCheckout({
            ...delivery,
            items: lines.map((line) => ({ product_id: line.productId, quantity: line.quantity })),
          })

      // the order is placed: the guest cart must go whatever happens next
      if (!isAuthenticated) clearGuestCart()

      let paymentError: unknown = null
      try {
        const payment = isAuthenticated
          ? await payOrder(order.id, method)
          : await payGuestOrder({ order_number: order.order_number, email: delivery.customer_email }, method)
        order = { ...order, payments: [...order.payments, payment] }
      } catch (error) {
        paymentError = error
      }
      return { order, paymentError }
    },
    onSettled: () => {
      // stock changed, the server cart was emptied and the order list has a new row
      void queryClient.invalidateQueries({ queryKey: productKeys.all })
      void queryClient.invalidateQueries({ queryKey: cartKeys.server() })
      void queryClient.invalidateQueries({ queryKey: orderKeys.all })
    },
  })
}

export function useCancelOrder() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: cancelOrder,
    onSuccess: (order) => {
      queryClient.setQueryData(orderKeys.detail(order.id), order)
      void queryClient.invalidateQueries({ queryKey: orderKeys.lists() })
      void queryClient.invalidateQueries({ queryKey: productKeys.all }) // stock is back
    },
  })
}

export function usePayOrder() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ orderId, method }: { orderId: number; method: PaymentMethod }) =>
      payOrder(orderId, method),
    onSuccess: (_payment, { orderId }) => {
      void queryClient.invalidateQueries({ queryKey: orderKeys.detail(orderId) })
    },
  })
}

/** Guest lookup: the order is returned by the mutation itself (nothing is cached or stored). */
export function useTrackOrder() {
  return useMutation({ mutationFn: (payload: TrackOrderPayload) => trackOrder(payload) })
}

export function usePayGuestOrder() {
  return useMutation({
    mutationFn: ({ access, method }: { access: TrackOrderPayload; method: PaymentMethod }) =>
      payGuestOrder(access, method),
  })
}
