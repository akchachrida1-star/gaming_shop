export type UserRole = 'customer' | 'admin'

export interface User {
  id: number
  username: string
  email: string
  role: UserRole
  is_active: boolean
  created_at: string
}

export interface AuthToken {
  access_token: string
  token_type: string
}

export interface LoginPayload {
  /** Email or username. */
  identifier: string
  password: string
}

export interface RegisterPayload {
  username: string
  email: string
  password: string
}

export interface UpdateProfilePayload {
  username?: string
  email?: string
  password?: string
}
