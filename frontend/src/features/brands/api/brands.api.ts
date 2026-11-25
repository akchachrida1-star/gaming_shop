import { api } from '../../../lib/axios'
import type { Brand } from '../types/brand.types'

export async function getBrands(): Promise<Brand[]> {
  const { data } = await api.get<Brand[]>('/brands')
  return data
}
