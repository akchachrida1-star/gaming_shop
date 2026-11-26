export interface Brand {
  id: number
  name: string
  description: string | null
}

export interface BrandPayload {
  name: string
  description: string | null
}
