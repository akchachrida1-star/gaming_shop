import { api } from '../../../lib/axios'
import type {
  AuthToken,
  LoginPayload,
  RegisterPayload,
  UpdateProfilePayload,
  User,
} from '../types/auth.types'

export async function login({ identifier, password }: LoginPayload): Promise<AuthToken> {
  // The backend uses the OAuth2 password flow: form-encoded body, field named "username"
  const body = new URLSearchParams({ username: identifier, password })
  const { data } = await api.post<AuthToken>('/auth/login', body, {
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
  })
  return data
}

export async function register(payload: RegisterPayload): Promise<User> {
  const { data } = await api.post<User>('/auth/register', payload)
  return data
}

export async function getMe(): Promise<User> {
  const { data } = await api.get<User>('/users/me')
  return data
}

export async function updateMe(payload: UpdateProfilePayload): Promise<User> {
  const { data } = await api.patch<User>('/users/me', payload)
  return data
}
