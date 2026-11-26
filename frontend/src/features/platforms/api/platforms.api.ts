import { api } from '../../../lib/axios'
import type { Platform, PlatformPayload } from '../types/platform.types'

export async function getPlatforms(): Promise<Platform[]> {
  const { data } = await api.get<Platform[]>('/platforms')
  return data
}

export async function createPlatform(payload: PlatformPayload): Promise<Platform> {
  const { data } = await api.post<Platform>('/platforms', payload)
  return data
}

export async function updatePlatform(id: number, payload: Partial<PlatformPayload>): Promise<Platform> {
  const { data } = await api.patch<Platform>(`/platforms/${id}`, payload)
  return data
}

/** The API refuses (409) while games still use the platform. */
export async function deletePlatform(id: number): Promise<void> {
  await api.delete(`/platforms/${id}`)
}
