import type { ProductImage } from './types/product.types'

/** Primary image if any, otherwise the first one. */
export function getPrimaryImage(images: ProductImage[]): ProductImage | undefined {
  return images.find((image) => image.is_primary) ?? images[0]
}

export interface StockStatus {
  label: string
  tone: 'ok' | 'low' | 'out'
}

export function getStockStatus(quantity: number): StockStatus {
  if (quantity <= 0) return { label: 'Out of stock', tone: 'out' }
  if (quantity <= 5) return { label: `Only ${quantity} left`, tone: 'low' }
  return { label: 'In stock', tone: 'ok' }
}
