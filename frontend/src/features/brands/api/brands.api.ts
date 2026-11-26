import { api } from '../../../lib/axios'
import type { Brand, BrandPayload } from '../types/brand.types'

export async function getBrands(): Promise<Brand[]> {
  const { data } = await api.get<Brand[]>('/brands')
  return data
}

export async function createBrand(payload: BrandPayload): Promise<Brand> {
  const { data } = await api.post<Brand>('/brands', payload)
  return data
}

export async function updateBrand(id: number, payload: Partial<BrandPayload>): Promise<Brand> {
  const { data } = await api.patch<Brand>(`/brands/${id}`, payload)
  return data
}

/** The API refuses (409) while products still use the brand. */
export async function deleteBrand(id: number): Promise<void> {
  await api.delete(`/brands/${id}`)
}
