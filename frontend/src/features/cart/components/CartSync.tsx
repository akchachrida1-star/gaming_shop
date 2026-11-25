import { useGuestCartMerge } from '../hooks/useGuestCartMerge'

/** Mount once, inside <AuthProvider>: merges the guest cart as soon as someone logs in. */
export function CartSync() {
  useGuestCartMerge()
  return null
}
