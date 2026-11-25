import { useState, type SubmitEvent } from 'react'
import { useMutation } from '@tanstack/react-query'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { Button } from '../components/ui/Button'
import { ErrorMessage } from '../components/ui/ErrorMessage'
import { Input } from '../components/ui/Input'
import { useAuth } from '../features/auth/hooks/useAuth'
import { getErrorMessage } from '../lib/utils'

interface LocationState {
  from?: { pathname: string }
}

export function LoginPage() {
  const { login, isAuthenticated } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const redirectTo = (location.state as LocationState | null)?.from?.pathname ?? '/'

  const [identifier, setIdentifier] = useState('')
  const [password, setPassword] = useState('')

  const mutation = useMutation({
    mutationFn: login,
    onSuccess: () => navigate(redirectTo, { replace: true }),
  })

  if (isAuthenticated && !mutation.isPending) {
    return <Navigate to={redirectTo} replace />
  }

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    mutation.mutate({ identifier: identifier.trim(), password })
  }

  return (
    <div className="mx-auto max-w-md">
      <h1 className="text-3xl font-bold">Log in</h1>
      <p className="mt-1 text-sm text-text-secondary">
        New here?{' '}
        <Link to="/register" className="font-medium text-primary-hover hover:underline">
          Create an account
        </Link>
      </p>

      <form
        onSubmit={handleSubmit}
        className="mt-6 space-y-4 rounded-card border border-border bg-surface p-6 shadow-card"
      >
        {mutation.isError && <ErrorMessage message={getErrorMessage(mutation.error)} />}
        <Input
          label="Email or username"
          autoComplete="username"
          required
          value={identifier}
          onChange={(e) => setIdentifier(e.target.value)}
        />
        <Input
          label="Password"
          type="password"
          autoComplete="current-password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        <Button type="submit" loading={mutation.isPending} className="w-full">
          Log in
        </Button>
      </form>
    </div>
  )
}
