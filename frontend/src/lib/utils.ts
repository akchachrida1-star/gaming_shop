import { isAxiosError } from 'axios'
import { env } from '../config/env'
import type { ApiErrorBody } from '../types/common.types'

/** Join class names, skipping falsy values. */
export function cn(...parts: (string | false | null | undefined)[]): string {
  return parts.filter(Boolean).join(' ')
}

const priceFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: env.CURRENCY,
})

/** The API sends prices as strings ("599.90"): convert only for display. */
export function formatPrice(value: string | number): string {
  return priceFormatter.format(Number(value))
}

/** Format a date-only value ("2024-05-17") without timezone shifts. */
export function formatDate(value: string): string {
  return new Date(value).toLocaleDateString('en-US', { dateStyle: 'medium', timeZone: 'UTC' })
}

/** Turn any thrown value into a message that is safe to show to the user. */
export function getErrorMessage(error: unknown, fallback = 'Something went wrong'): string {
  if (isAxiosError<ApiErrorBody>(error)) {
    if (!error.response) {
      return 'Cannot reach the server. Is the backend running?'
    }
    const detail = error.response.data?.detail
    if (typeof detail === 'string') {
      return detail
    }
    if (Array.isArray(detail) && detail.length > 0) {
      return detail
        .map((item) => {
          const field = item.loc.filter((part) => part !== 'body').join('.')
          return field ? `${field}: ${item.msg}` : item.msg
        })
        .join(', ')
    }
  }
  return error instanceof Error ? error.message : fallback
}

/** Drop empty query params (undefined, null, '' and false) before sending. */
export function cleanParams(params: object): Record<string, unknown> {
  return Object.fromEntries(
    Object.entries(params).filter(
      ([, value]) => value !== undefined && value !== null && value !== '' && value !== false,
    ),
  )
}

/** Image URLs from the API may be relative to the backend. */
export function resolveImageUrl(url: string): string {
  if (/^(https?:)?\/\//.test(url) || url.startsWith('data:')) {
    return url
  }
  return `${env.API_URL}${url.startsWith('/') ? '' : '/'}${url}`
}
