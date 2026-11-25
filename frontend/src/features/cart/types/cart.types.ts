import type { ProductSummary } from '../../products/types/product.types'

// ---- Server contract (GET /cart and friends). Money is a STRING ("1259.79"). ----

export interface ServerCartItem {
  id: number
  product_id: number
  quantity: number
  product: ProductSummary
  subtotal: string
}

export interface ServerCart {
  id: number
  items: ServerCartItem[]
  total_amount: string
  total_items: number
}

export interface AddCartItemPayload {
  product_id: number
  quantity: number
}

// ---- Guest cart: only ids + quantities are stored, never prices ----

export interface GuestCartItem {
  product_id: number
  quantity: number
}

/** What a stock check needs to know about a product. */
export type StockInfo = Pick<ProductSummary, 'id' | 'name' | 'stock_quantity'>

// ---- One shape for the UI, whether the cart lives on the server or in localStorage ----

export interface CartLine {
  /** Stable React key. */
  key: string
  productId: number
  /** Server cart item id. Only set for logged-in users. */
  itemId?: number
  quantity: number
  product: ProductSummary
  subtotal: string
}

export interface CartView {
  lines: CartLine[]
  totalItems: number
  totalAmount: string
  isLoading: boolean
  isError: boolean
  error: unknown
}

export interface MergeResult {
  merged: number
  skipped: { productId: number; message: string }[]
}
