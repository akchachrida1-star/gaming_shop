import type { GameDetail, GameDetailPayload, ProductDetail, ProductPayload } from './types/product.types'

/** Form state: every field is a string (inputs always give strings). */
export interface ProductFormValues {
  name: string
  sku: string
  price: string
  stock_quantity: string
  category_id: string
  brand_id: string
  description: string
  is_active: boolean
}

export type ProductFormErrors = Partial<Record<keyof ProductFormValues, string>>

export const EMPTY_PRODUCT_FORM: ProductFormValues = {
  name: '',
  sku: '',
  price: '',
  stock_quantity: '0',
  category_id: '',
  brand_id: '',
  description: '',
  is_active: true,
}

export function productToForm(product: ProductDetail): ProductFormValues {
  return {
    name: product.name,
    sku: product.sku,
    price: product.price,
    stock_quantity: String(product.stock_quantity),
    category_id: String(product.category_id),
    brand_id: product.brand_id === null ? '' : String(product.brand_id),
    description: product.description ?? '',
    is_active: product.is_active,
  }
}

/** Same limits as the API (ProductBase) so the admin sees the problem before sending. */
export function validateProduct(values: ProductFormValues): ProductFormErrors {
  const errors: ProductFormErrors = {}
  if (!values.name.trim()) errors.name = 'Name is required'
  else if (values.name.trim().length > 255) errors.name = 'At most 255 characters'
  if (!values.sku.trim()) errors.sku = 'SKU is required'
  else if (values.sku.trim().length > 64) errors.sku = 'At most 64 characters'
  if (!/^\d{1,8}(\.\d{1,2})?$/.test(values.price.trim())) {
    errors.price = 'Enter a price like 599.90 (max 2 decimals)'
  }
  if (!/^\d+$/.test(values.stock_quantity.trim())) {
    errors.stock_quantity = 'Enter a whole number, 0 or more'
  }
  if (!values.category_id) errors.category_id = 'Choose a category'
  return errors
}

export function toProductPayload(values: ProductFormValues): ProductPayload {
  return {
    name: values.name.trim(),
    sku: values.sku.trim(),
    price: values.price.trim(),
    stock_quantity: Number(values.stock_quantity),
    category_id: Number(values.category_id),
    brand_id: values.brand_id ? Number(values.brand_id) : null,
    description: values.description.trim() || null,
    is_active: values.is_active,
  }
}

// ---------------- game details ----------------

export interface GameFormValues {
  platform_id: string
  publisher: string
  developer: string
  genre: string
  release_date: string
  edition: string
}

export const EMPTY_GAME_FORM: GameFormValues = {
  platform_id: '',
  publisher: '',
  developer: '',
  genre: '',
  release_date: '',
  edition: 'Standard',
}

export function gameToForm(game: GameDetail | null): GameFormValues {
  if (!game) return EMPTY_GAME_FORM
  return {
    platform_id: String(game.platform_id),
    publisher: game.publisher ?? '',
    developer: game.developer ?? '',
    genre: game.genre ?? '',
    release_date: game.release_date ?? '',
    edition: game.edition,
  }
}

export function toGamePayload(values: GameFormValues): GameDetailPayload {
  return {
    platform_id: Number(values.platform_id),
    publisher: values.publisher.trim() || null,
    developer: values.developer.trim() || null,
    genre: values.genre.trim() || null,
    release_date: values.release_date || null,
    edition: values.edition.trim() || 'Standard',
  }
}
