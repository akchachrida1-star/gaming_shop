import type { CartLine } from './types/cart.types'

// Prices come as strings ("599.90"). Guest totals are computed in integer cents
// so 0.1 + 0.2 style floating-point errors can never show up on screen.

export function toCents(price: string): number {
  return Math.round(Number(price) * 100)
}

export function fromCents(cents: number): string {
  return (cents / 100).toFixed(2)
}

export function lineSubtotal(price: string, quantity: number): string {
  return fromCents(toCents(price) * quantity)
}

export function sumMoney(values: string[]): string {
  return fromCents(values.reduce((sum, value) => sum + toCents(value), 0))
}

export type LineIssue = 'unavailable' | 'over-stock'

/** Why a cart line cannot be bought as it is (null = fine). */
export function getLineIssue(line: CartLine): LineIssue | null {
  const { product, quantity } = line
  if (!product.is_active || product.stock_quantity <= 0) return 'unavailable'
  if (quantity > product.stock_quantity) return 'over-stock'
  return null
}
