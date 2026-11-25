import { useState, type SubmitEvent } from 'react'
import { useMutation } from '@tanstack/react-query'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { Button } from '../components/ui/Button'
import { ErrorMessage } from '../components/ui/ErrorMessage'
import { Input } from '../components/ui/Input'
import { useAuth } from '../features/auth/hooks/useAuth'
import { getErrorMessage } from '../lib/utils'

// Same limits as the backend (UserCreate): bcrypt ignores everything after 72 bytes
const PASSWORD_MIN = 8
const PASSWORD_MAX = 72

export function RegisterPage() {
  const { register, isAuthenticated } = useAuth()
  const navigate = useNavigate()

  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [formError, setFormError] = useState<string | null>(null)

  const mutation = useMutation({
    mutationFn: register,
    onSuccess: () => navigate('/', { replace: true }),
  })

  if (isAuthenticated && !mutation.isPending) {
    return <Navigate to="/" replace />
  }

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    if (password !== confirm) {
      setFormError('Passwords do not match')
      return
    }
    setFormError(null)
    mutation.mutate({ username: username.trim(), email: email.trim(), password })
  }

  const error = formError ?? (mutation.isError ? getErrorMessage(mutation.error) : null)

  return (
    <div className="mx-auto max-w-md">
      <h1 className="text-3xl font-bold">Create your account</h1>
      <p className="mt-1 text-sm text-text-secondary">
        Already registered?{' '}
        <Link to="/login" className="font-medium text-primary-hover hover:underline">
          Log in
        </Link>
      </p>

      <form
        onSubmit={handleSubmit}
        className="mt-6 space-y-4 rounded-card border border-border bg-surface p-6 shadow-card"
      >
        {error && <ErrorMessage message={error} />}
        <Input
          label="Username"
          autoComplete="username"
          required
          minLength={3}
          maxLength={50}
          value={username}
          onChange={(e) => setUsername(e.target.value)}
        />
        <Input
          label="Email"
          type="email"
          autoComplete="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <Input
          label="Password"
          type="password"
          autoComplete="new-password"
          required
          minLength={PASSWORD_MIN}
          maxLength={PASSWORD_MAX}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        <Input
          label="Confirm password"
          type="password"
          autoComplete="new-password"
          required
          value={confirm}
          onChange={(e) => setConfirm(e.target.value)}
        />
        <Button type="submit" loading={mutation.isPending} className="w-full">
          Sign up
        </Button>
      </form>
    </div>
  )
}
