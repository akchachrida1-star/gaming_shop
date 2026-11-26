export interface Platform {
  id: number
  name: string
  manufacturer: string | null
  description: string | null
}

export interface PlatformPayload {
  name: string
  manufacturer: string | null
  description: string | null
}
