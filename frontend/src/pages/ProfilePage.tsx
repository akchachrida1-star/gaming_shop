import { useState } from 'react'
import { Button } from '../components/ui/Button'
import { ErrorMessage } from '../components/ui/ErrorMessage'
import { Input } from '../components/ui/Input'
import { useAuth } from '../features/auth/hooks/useAuth'
import { useUpdateProfile } from '../features/auth/hooks/useUpdateProfile'
import type { User } from '../features/auth/types/auth.types'
import { formatDate, getErrorMessage } from '../lib/utils'

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function AccountForm({ user }: { user: User }) {
  const update = useUpdateProfile()
  const [username, setUsername] = useState(user.username)
  const [email, setEmail] = useState(user.email)
  const [errors, setErrors] = useState<{ username?: string; email?: string }>({})

  function handleSubmit(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    const name = username.trim()
    const mail = email.trim()
    const found: typeof errors = {}
    if (name.length < 3 || name.length > 50) found.username = 'Between 3 and 50 characters'
    if (!EMAIL.test(mail)) found.email = 'Enter a valid email address'
    setErrors(found)
    if (Object.keys(found).length > 0) return

    // only what changed: the API ignores the rest anyway, and "nothing changed" needs no request
    const payload = {
      ...(name !== user.username && { username: name }),
      ...(mail.toLowerCase() !== user.email && { email: mail }),
    }
    if (Object.keys(payload).length > 0) update.mutate(payload)
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="space-y-4 rounded-card border border-border bg-surface p-5 shadow-card"
    >
      <h2 className="text-lg font-bold">Account</h2>
      {update.isError && <ErrorMessage message={getErrorMessage(update.error)} />}
      {update.isSuccess && !update.isPending && (
        <p role="status" className="rounded-lg bg-success-soft px-4 py-2 text-sm text-success-text">
          Your account was updated.
        </p>
      )}
      <Input
        label="Username"
        autoComplete="username"
        value={username}
        error={errors.username}
        onChange={(e) => {
          setUsername(e.target.value)
          setErrors((c) => ({ ...c, username: undefined }))
          update.reset()
        }}
      />
      <Input
        label="Email"
        type="email"
        autoComplete="email"
        value={email}
        error={errors.email}
        onChange={(e) => {
          setEmail(e.target.value)
          setErrors((c) => ({ ...c, email: undefined }))
          update.reset()
        }}
      />
      <Button type="submit" loading={update.isPending}>
        Save changes
      </Button>
    </form>
  )
}

function PasswordForm() {
  const update = useUpdateProfile()
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [error, setError] = useState('')

  function handleSubmit(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    if (password.length < 8 || password.length > 72) return setError('Between 8 and 72 characters')
    if (password !== confirm) return setError('The two passwords are different')
    setError('')
    update.mutate({ password }, { onSuccess: () => { setPassword(''); setConfirm('') } })
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="space-y-4 rounded-card border border-border bg-surface p-5 shadow-card"
    >
      <h2 className="text-lg font-bold">Change password</h2>
      {update.isError && <ErrorMessage message={getErrorMessage(update.error)} />}
      {update.isSuccess && !update.isPending && (
        <p role="status" className="rounded-lg bg-success-soft px-4 py-2 text-sm text-success-text">
          Password changed.
        </p>
      )}
      <Input
        label="New password"
        type="password"
        autoComplete="new-password"
        value={password}
        error={error}
        onChange={(e) => { setPassword(e.target.value); setError(''); update.reset() }}
      />
      <Input
        label="Confirm new password"
        type="password"
        autoComplete="new-password"
        value={confirm}
        onChange={(e) => { setConfirm(e.target.value); setError(''); update.reset() }}
      />
      <Button type="submit" loading={update.isPending}>
        Change password
      </Button>
    </form>
  )
}

export function ProfilePage() {
  const { user } = useAuth()
  if (!user) return null // ProtectedRoute guarantees a user

  return (
    <div className="mx-auto max-w-xl space-y-6">
      <div>
        <h1 className="text-3xl font-bold">My profile</h1>
        <p className="text-sm text-text-secondary">Member since {formatDate(user.created_at)}</p>
      </div>
      <AccountForm user={user} />
      <PasswordForm />
    </div>
  )
}
