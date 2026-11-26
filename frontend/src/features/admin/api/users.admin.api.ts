import { api } from '../../../lib/axios'
import type { Page } from '../../../types/common.types'
import type { User, UserRole } from '../../auth/types/auth.types'

export interface UserAdminPatch {
  role?: UserRole
  is_active?: boolean
}

export async function getUsers(params: { skip: number; limit: number }): Promise<Page<User>> {
  const { data } = await api.get<Page<User>>('/users', { params })
  return data
}

export async function updateUser(id: number, patch: UserAdminPatch): Promise<User> {
  const { data } = await api.patch<User>(`/users/${id}`, patch)
  return data
}
