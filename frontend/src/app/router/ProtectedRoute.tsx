import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { PageLoader } from '../../components/ui/Spinner'
import { useAuth } from '../../features/auth/hooks/useAuth'

interface ProtectedRouteProps {
  /** Only admins may enter; customers are sent back to the home page. */
  requireAdmin?: boolean
}

/**
 * Layout route that guards its children:
 *   <Route element={<ProtectedRoute />}>            // any logged-in user
 *   <Route element={<ProtectedRoute requireAdmin />}> // admins only
 */
export function ProtectedRoute({ requireAdmin = false }: ProtectedRouteProps) {
  const { isAuthenticated, isAdmin, isLoading } = useAuth()
  const location = useLocation()

  if (isLoading) {
    return <PageLoader />
  }
  if (!isAuthenticated) {
    // remember where the user wanted to go, LoginPage sends them back there
    return <Navigate to="/login" replace state={{ from: location }} />
  }
  if (requireAdmin && !isAdmin) {
    return <Navigate to="/" replace />
  }
  return <Outlet />
}
