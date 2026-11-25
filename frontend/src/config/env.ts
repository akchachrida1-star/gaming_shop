const rawApiUrl = import.meta.env.VITE_API_URL ?? 'http://localhost:8000'

export const env = {
  API_URL: rawApiUrl.replace(/\/+$/, ''),
  CURRENCY: import.meta.env.VITE_CURRENCY ?? 'MAD',
} as const
