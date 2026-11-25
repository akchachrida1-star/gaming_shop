import { api } from '../../../lib/axios'
import type { Platform } from '../types/platform.types'

export async function getPlatforms(): Promise<Platform[]> {
  const { data } = await api.get<Platform[]>('/platforms')
  return data
}
