import type { Brand } from '../../brands/types/brand.types'
import type { Category } from '../../categories/types/category.types'
import type { Platform } from '../../platforms/types/platform.types'

export interface ProductImage {
  id: number
  product_id: number
  image_url: string
  is_primary: boolean
  display_order: number
  alt_text: string | null
}

/** Light version returned by list endpoints. Prices are STRINGS ("599.90"). */
export interface ProductSummary {
  id: number
  name: string
  sku: string
  price: string
  stock_quantity: number
  is_active: boolean
  images: ProductImage[]
}

export interface GameDetail {
  id: number
  product_id: number
  platform_id: number
  publisher: string | null
  developer: string | null
  genre: string | null
  release_date: string | null
  edition: string
  platform: Platform
}

/** Full version returned by GET /products/{id}. */
export interface ProductDetail extends ProductSummary {
  description: string | null
  category_id: number
  brand_id: number | null
  created_at: string
  updated_at: string
  category: Category
  brand: Brand | null
  game_detail: GameDetail | null
}

export type ProductSort = 'newest' | 'price_asc' | 'price_desc' | 'name'

/** What the user can filter on (also what we keep in the URL). */
export interface ProductFilterValues {
  q?: string
  category_id?: number
  brand_id?: number
  platform_id?: number
  min_price?: string
  max_price?: string
  in_stock?: boolean
  sort?: ProductSort
}

/** Filters + pagination, exactly as GET /products expects them. */
export interface ProductListParams extends ProductFilterValues {
  skip?: number
  limit?: number
}

// ---------- admin payloads (exactly what POST/PATCH /products, /images and /game-details accept) ----------

export interface ProductPayload {
  name: string
  description: string | null
  sku: string
  /** Decimal as a string ("599.90"), the same way the API returns it. */
  price: string
  stock_quantity: number
  category_id: number
  brand_id: number | null
  is_active: boolean
}

export interface ProductImagePayload {
  image_url: string
  is_primary: boolean
  display_order: number
  alt_text: string | null
}

export type ProductImageUpdatePayload = Partial<ProductImagePayload>

export interface GameDetailPayload {
  platform_id: number
  publisher: string | null
  developer: string | null
  genre: string | null
  /** ISO date ("2024-05-17") or null. */
  release_date: string | null
  edition: string
}
