import axios, { isAxiosError } from 'axios'
import { env } from '../config/env'
import { clearToken, getToken, UNAUTHORIZED_EVENT } from './token'

// No default Content-Type: Axios picks JSON for objects and form-encoding for
// URLSearchParams (needed by /auth/login). A forced JSON header would break login.
export const api = axios.create({
  baseURL: env.API_URL,
})

api.interceptors.request.use((config) => {
  const token = getToken()
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

api.interceptors.response.use(
  (response) => response,
  (error: unknown) => {
    // Only for logged-in users: a wrong password on /auth/login is also a 401
    // but there is no token yet, so it must not trigger a logout.
    if (isAxiosError(error) && error.response?.status === 401 && getToken()) {
      clearToken()
      window.dispatchEvent(new Event(UNAUTHORIZED_EVENT))
    }
    return Promise.reject(error)
  },
)
