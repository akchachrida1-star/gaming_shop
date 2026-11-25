import { useCallback, useMemo } from 'react'
import { useSearchParams } from 'react-router-dom'
import { cleanParams } from '../../../lib/utils'
import type { ProductFilterValues, ProductSort } from '../types/product.types'

export const PAGE_SIZE = 12

const SORTS: readonly ProductSort[] = ['newest', 'price_asc', 'price_desc', 'name']

function toInt(value: string | null): number | undefined {
  if (!value) return undefined
  const n = Number(value)
  return Number.isInteger(n) && n > 0 ? n : undefined
}

function toPrice(value: string | null): string | undefined {
  if (!value) return undefined
  const n = Number(value)
  return Number.isFinite(n) && n >= 0 ? value : undefined
}

function parseFilters(params: URLSearchParams): ProductFilterValues {
  const sort = params.get('sort')
  return {
    q: params.get('q') || undefined,
    category_id: toInt(params.get('category_id')),
    brand_id: toInt(params.get('brand_id')),
    platform_id: toInt(params.get('platform_id')),
    min_price: toPrice(params.get('min_price')),
    max_price: toPrice(params.get('max_price')),
    in_stock: params.get('in_stock') === 'true' ? true : undefined,
    sort: SORTS.find((s) => s === sort),
  }
}

/**
 * Product filters + current page live in the URL (?q=ps5&page=2):
 * links are shareable, and the back button and refresh just work.
 */
export function useProductFilters() {
  const [searchParams, setSearchParams] = useSearchParams()

  const filters = useMemo(() => parseFilters(searchParams), [searchParams])
  const page = toInt(searchParams.get('page')) ?? 1

  const setFilters = useCallback(
    (next: ProductFilterValues) => {
      // changing filters always goes back to page 1
      const entries = Object.entries(cleanParams(next)).map(([k, v]) => [k, String(v)])
      setSearchParams(new URLSearchParams(entries))
    },
    [setSearchParams],
  )

  const setPage = useCallback(
    (nextPage: number) => {
      const params = new URLSearchParams(searchParams)
      if (nextPage <= 1) {
        params.delete('page')
      } else {
        params.set('page', String(nextPage))
      }
      setSearchParams(params)
    },
    [searchParams, setSearchParams],
  )

  return { filters, page, pageSize: PAGE_SIZE, skip: (page - 1) * PAGE_SIZE, setFilters, setPage }
}
