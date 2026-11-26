import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { isAxiosError } from 'axios'
import { clearToken, getToken, setToken, UNAUTHORIZED_EVENT } from '../../../lib/token'
import * as authApi from '../api/auth.api'
import type { LoginPayload, RegisterPayload } from '../types/auth.types'
import { ME_KEY } from '../hooks/authKeys'
import { AuthContext, type AuthContextValue } from './AuthContext'

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient()
  const [token, setTokenState] = useState<string | null>(() => getToken())

  const meQuery = useQuery({
    queryKey: ME_KEY,
    queryFn: async () => {
      try {
        return await authApi.getMe()
      } catch (error) {
        // Deactivated account: the token is valid but the API answers 403.
        // Same path as an expired token (401, handled by the Axios interceptor).
        if (isAxiosError(error) && error.response?.status === 403) {
          window.dispatchEvent(new Event(UNAUTHORIZED_EVENT))
        }
        throw error
      }
    },
    enabled: token !== null,
    retry: false,
  })

  const logout = useCallback(() => {
    clearToken()
    setTokenState(null)
    queryClient.clear() // drop every cached, user-specific response
  }, [queryClient])

  // The Axios interceptor announces expired/invalid tokens (401)
  useEffect(() => {
    window.addEventListener(UNAUTHORIZED_EVENT, logout)
    return () => window.removeEventListener(UNAUTHORIZED_EVENT, logout)
  }, [logout])

  const login = useCallback(
    async (payload: LoginPayload) => {
      const { access_token } = await authApi.login(payload)
      setToken(access_token)
      setTokenState(access_token)
      try {
        // Load the profile now so the user is known before the page navigates away
        await queryClient.fetchQuery({ queryKey: ME_KEY, queryFn: authApi.getMe })
      } catch (error) {
        clearToken()
        setTokenState(null)
        throw error
      }
    },
    [queryClient],
  )

  const register = useCallback(
    async (payload: RegisterPayload) => {
      await authApi.register(payload)
      await login({ identifier: payload.email, password: payload.password })
    },
    [login],
  )

  const value = useMemo<AuthContextValue>(() => {
    const user = token !== null ? (meQuery.data ?? null) : null
    return {
      user,
      isAuthenticated: user !== null,
      isAdmin: user?.role === 'admin',
      isLoading: token !== null && meQuery.isPending,
      login,
      register,
      logout,
    }
  }, [token, meQuery.data, meQuery.isPending, login, register, logout])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
