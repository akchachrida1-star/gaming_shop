import { api } from '../../../lib/axios'
import type { Page } from '../../../types/common.types'
import type { User } from '../../auth/types/auth.types'

/** The API has no stats endpoint: every count is the `total` of a list asked for one row. */
export async function getUsersTotal(): Promise<number> {
  const { data } = await api.get<Page<User>>('/users', { params: { limit: 1 } })
  return data.total
}
