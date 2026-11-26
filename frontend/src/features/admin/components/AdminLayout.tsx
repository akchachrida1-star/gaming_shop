import { NavLink, Outlet } from 'react-router-dom'
import { cn } from '../../../lib/utils'

const LINKS = [
  { to: '/admin/dashboard', label: 'Dashboard' },
  { to: '/admin/orders', label: 'Orders' },
  { to: '/admin/products', label: 'Products' },
  { to: '/admin/inventory', label: 'Inventory' },
  { to: '/admin/categories', label: 'Categories' },
  { to: '/admin/brands', label: 'Brands' },
  { to: '/admin/platforms', label: 'Platforms' },
  { to: '/admin/users', label: 'Accounts' },
]

function linkClass({ isActive }: { isActive: boolean }) {
  return cn(
    'whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium transition-colors',
    isActive
      ? 'bg-primary-soft text-primary-hover'
      : 'text-text-secondary hover:bg-surface-muted hover:text-text-primary',
  )
}

/** Sidebar on desktop, a scrollable tab row on phones. */
export function AdminLayout() {
  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[12rem_minmax(0,1fr)]">
      <aside>
        <p className="mb-2 hidden px-3 text-xs font-semibold uppercase tracking-wide text-text-secondary lg:block">
          Admin
        </p>
        <nav
          aria-label="Admin"
          className="flex gap-1 overflow-x-auto rounded-card border border-border bg-surface p-1 shadow-card lg:flex-col lg:border-0 lg:bg-transparent lg:p-0 lg:shadow-none"
        >
          {LINKS.map((link) => (
            <NavLink key={link.to} to={link.to} className={linkClass}>
              {link.label}
            </NavLink>
          ))}
        </nav>
      </aside>
      <div className="min-w-0">
        <Outlet />
      </div>
    </div>
  )
}
