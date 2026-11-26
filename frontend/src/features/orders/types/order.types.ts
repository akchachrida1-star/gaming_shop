export type OrderStatus =
  | 'pending'
  | 'confirmed'
  | 'processing'
  | 'shipped'
  | 'delivered'
  | 'cancelled'

export type PaymentMethod = 'cash_on_delivery' | 'card'
export type PaymentStatus = 'pending' | 'paid' | 'failed' | 'refunded'

/** Fields of the delivery form (same rules as the API's DeliveryInfo). */
export interface DeliveryInfo {
  customer_name: string
  customer_email: string
  customer_phone: string
  delivery_address: string
  city: string
  postal_code: string | null
}

export interface GuestOrderItem {
  product_id: number
  quantity: number
}

export interface GuestCheckoutPayload extends DeliveryInfo {
  items: GuestOrderItem[]
}

export interface TrackOrderPayload {
  order_number: string
  email: string
}

/** Everything is a snapshot taken at purchase time: it never changes when the product does. */
export interface OrderItem {
  id: number
  product_id: number | null
  product_name: string
  sku: string
  unit_price: string
  quantity: number
  subtotal: string
}

export interface Payment {
  id: number
  order_id: number
  method: PaymentMethod
  status: PaymentStatus
  amount: string
  transaction_reference: string | null
  created_at: string
}

export interface OrderSummary {
  id: number
  order_number: string
  status: OrderStatus
  total_amount: string
  created_at: string
}

export interface Order extends DeliveryInfo, OrderSummary {
  user_id: number | null
  updated_at: string
  items: OrderItem[]
  payments: Payment[]
}

// ---------- admin ----------

export interface AdminOrderListParams {
  status?: OrderStatus
  /** Searches order number, customer name and email. */
  q?: string
  skip?: number
  limit?: number
}

export interface PaymentStatusPayload {
  status: PaymentStatus
  transaction_reference?: string | null
}
