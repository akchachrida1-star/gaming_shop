const TOKEN_KEY = 'gaming-shop.token'

/** Fired by the Axios interceptor when the API answers 401 for a logged-in user. */
export const UNAUTHORIZED_EVENT = 'auth:unauthorized'

// localStorage can throw (private mode, blocked storage): never let that crash the app.

export function getToken(): string | null {
  try {
    return localStorage.getItem(TOKEN_KEY)
  } catch {
    return null
  }
}

export function setToken(token: string): void {
  try {
    localStorage.setItem(TOKEN_KEY, token)
  } catch {
    // storage unavailable: the session just won't survive a reload
  }
}

export function clearToken(): void {
  try {
    localStorage.removeItem(TOKEN_KEY)
  } catch {
    // nothing to clear
  }
}
