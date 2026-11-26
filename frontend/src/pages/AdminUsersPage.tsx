import { useSearchParams } from 'react-router-dom'
import { Button } from '../components/ui/Button'
import { ErrorMessage } from '../components/ui/ErrorMessage'
import { Pagination } from '../components/ui/Pagination'
import { PageLoader } from '../components/ui/Spinner'
import { useAdminUsers, useUpdateUser } from '../features/admin/hooks/useAdminUsers'
import { useAuth } from '../features/auth/hooks/useAuth'
import type { User } from '../features/auth/types/auth.types'
import { formatDate, getErrorMessage } from '../lib/utils'

const PAGE_SIZE = 20

export function AdminUsersPage() {
  const { user: me } = useAuth()
  const [params, setParams] = useSearchParams()
  const page = Math.max(1, Number(params.get('page')) || 1)
  const { data, isPending, isError, error } = useAdminUsers((page - 1) * PAGE_SIZE, PAGE_SIZE)
  const update = useUpdateUser()

  function changeRole(user: User) {
    const role = user.role === 'admin' ? 'customer' : 'admin'
    const question =
      role === 'admin'
        ? `Give ${user.username} full admin access?`
        : `Remove admin access from ${user.username}?`
    if (window.confirm(question)) update.mutate({ id: user.id, patch: { role } })
  }

  function toggleActive(user: User) {
    if (user.is_active && !window.confirm(`Deactivate ${user.username}? They will no longer be able to log in.`)) {
      return
    }
    update.mutate({ id: user.id, patch: { is_active: !user.is_active } })
  }

  return (
    <div>
      <h1 className="mb-1 text-3xl font-bold">Accounts</h1>
      <p className="mb-6 text-sm text-text-secondary">
        Change a role or deactivate an account. You cannot change your own.
      </p>

      {update.isError && (
        <div className="mb-4">
          <ErrorMessage message={getErrorMessage(update.error)} />
        </div>
      )}

      {isPending && <PageLoader />}
      {isError && <ErrorMessage message={getErrorMessage(error)} />}
      {data && (
        <>
          <p className="mb-2 text-sm text-text-secondary">{data.total} accounts</p>
          <ul className="divide-y divide-border rounded-card border border-border bg-surface shadow-card">
            {data.items.map((user) => {
              const isMe = user.id === me?.id
              return (
                <li key={user.id} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
                  <div className="min-w-0">
                    <p className="flex flex-wrap items-center gap-2 font-medium">
                      {user.username}
                      {isMe && <span className="text-xs font-normal text-text-secondary">(you)</span>}
                      <span
                        className={
                          'rounded-full px-2 py-0.5 text-xs font-semibold ' +
                          (user.role === 'admin'
                            ? 'bg-primary-soft text-primary-hover'
                            : 'bg-surface-muted text-text-primary')
                        }
                      >
                        {user.role === 'admin' ? 'Admin' : 'Customer'}
                      </span>
                      {!user.is_active && (
                        <span className="rounded-full bg-danger-soft px-2 py-0.5 text-xs font-semibold text-danger-text">
                          Deactivated
                        </span>
                      )}
                    </p>
                    <p className="break-all text-sm text-text-secondary">
                      {user.email} · joined {formatDate(user.created_at)}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      variant="secondary"
                      disabled={isMe || update.isPending}
                      onClick={() => changeRole(user)}
                      aria-label={`${user.role === 'admin' ? 'Make customer' : 'Make admin'}: ${user.username}`}
                    >
                      {user.role === 'admin' ? 'Make customer' : 'Make admin'}
                    </Button>
                    <Button
                      size="sm"
                      variant={user.is_active ? 'danger' : 'primary'}
                      disabled={isMe || update.isPending}
                      onClick={() => toggleActive(user)}
                      aria-label={`${user.is_active ? 'Deactivate' : 'Activate'}: ${user.username}`}
                    >
                      {user.is_active ? 'Deactivate' : 'Activate'}
                    </Button>
                  </div>
                </li>
              )
            })}
          </ul>
          <div className="mt-6">
            <Pagination
              page={page}
              pageSize={PAGE_SIZE}
              total={data.total}
              onPageChange={(next) => setParams(next > 1 ? { page: String(next) } : {})}
            />
          </div>
        </>
      )}
    </div>
  )
}
