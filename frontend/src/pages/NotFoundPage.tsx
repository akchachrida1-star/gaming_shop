import { Link } from 'react-router-dom'
import { buttonStyles } from '../components/ui/button-styles'

export function NotFoundPage() {
  return (
    <div className="py-20 text-center">
      <p className="text-6xl font-bold text-primary">404</p>
      <h1 className="mt-4 text-2xl font-bold">Page not found</h1>
      <p className="mt-2 text-text-secondary">The page you are looking for does not exist.</p>
      <Link to="/" className={buttonStyles({ className: 'mt-6' })}>
        Back to home
      </Link>
    </div>
  )
}
