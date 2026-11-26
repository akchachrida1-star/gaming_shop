import { Link, NavLink } from 'react-router-dom'
import { useAuth } from '../../features/auth/hooks/useAuth'
import { useCartCount } from '../../features/cart/hooks/useCartCount'
import { cn } from '../../lib/utils'
import { Button } from '../ui/Button'
import { buttonStyles } from '../ui/button-styles'

function navLinkClass({ isActive }: { isActive: boolean }) {
  return cn(
    'whitespace-nowrap text-sm font-medium transition-colors',
    isActive ? 'text-primary-hover' : 'text-text-secondary hover:text-text-primary',
  )
}

function CartLink() {
  const count = useCartCount()

  return (
    <NavLink
      to="/cart"
      aria-label={`Cart, ${count} ${count === 1 ? 'item' : 'items'}`}
      className={({ isActive }) =>
        cn(
          'relative rounded-lg p-2 transition-colors hover:bg-primary-soft',
          isActive ? 'text-primary-hover' : 'text-text-secondary hover:text-primary-hover',
        )
      }
    >
      <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.8">
        <path d="M3 4h2l2.4 11.2a1 1 0 0 0 1 .8h8.7a1 1 0 0 0 1-.8L20 8H6.2" />
        <circle cx="9.5" cy="20" r="1.3" />
        <circle cx="17" cy="20" r="1.3" />
      </svg>
      {count > 0 && (
        <span
          data-testid="cart-count"
          className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1 text-xs font-bold text-white"
        >
          {count}
        </span>
      )}
    </NavLink>
  )
}

function NavLinks({ showProfile = false }: { showProfile?: boolean }) {
  const { isAuthenticated, isAdmin } = useAuth()
  return (
    <>
      <NavLink to="/products" className={navLinkClass}>
        Products
      </NavLink>
      {isAuthenticated && (
        <NavLink to="/orders" className={navLinkClass}>
          My orders
        </NavLink>
      )}
      <NavLink to="/track" className={navLinkClass}>
        Track order
      </NavLink>
      {showProfile && isAuthenticated && (
        <NavLink to="/profile" className={navLinkClass}>
          Profile
        </NavLink>
      )}
      {isAdmin && (
        <NavLink to="/admin" className={navLinkClass}>
          Admin
        </NavLink>
      )}
    </>
  )
}

export function Navbar() {
  const { user, isAuthenticated, isLoading, logout } = useAuth()

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-surface/95 shadow-card backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4">
        <div className="flex items-center gap-4 sm:gap-8">
          <Link
            to="/"
            className="shrink-0 whitespace-nowrap text-lg font-bold tracking-tight text-text-primary"
          >
            Gaming<span className="text-primary">Shop</span>
          </Link>
          <nav className="hidden items-center gap-6 sm:flex">
            <NavLinks />
          </nav>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          <CartLink />
          {isLoading ? null : isAuthenticated && user ? (
            <>
              <Link
                to="/profile"
                className="hidden text-sm text-text-secondary hover:text-text-primary sm:inline"
              >
                Hi, <span className="font-medium text-text-primary">{user.username}</span>
              </Link>
              <Button variant="secondary" size="sm" className="whitespace-nowrap" onClick={logout}>
                Log out
              </Button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className={buttonStyles({ variant: 'ghost', size: 'sm', className: 'whitespace-nowrap' })}
              >
                Log in
              </Link>
              {/* on phones "Sign up" is one tap away on the login page: keeps the bar on one line */}
              <span className="hidden sm:block">
                <Link
                  to="/register"
                  className={buttonStyles({ size: 'sm', className: 'whitespace-nowrap' })}
                >
                  Sign up
                </Link>
              </span>
            </>
          )}
        </div>
      </div>
      {/* phones: the links do not fit next to the logo, so they get their own row */}
      <nav className="flex items-center gap-5 overflow-x-auto border-t border-border px-4 py-2 sm:hidden">
        <NavLinks showProfile />
      </nav>
    </header>
  )
}
