import { cn } from '../../lib/utils'

const dimensions = {
  sm: 'h-4 w-4 border-2',
  md: 'h-8 w-8 border-4',
  lg: 'h-12 w-12 border-4',
}

interface SpinnerProps {
  size?: keyof typeof dimensions
  label?: string
}

export function Spinner({ size = 'md', label = 'Loading' }: SpinnerProps) {
  return (
    <span
      role="status"
      aria-label={label}
      className={cn(
        'inline-block animate-spin rounded-full border-slate-600 border-t-indigo-400',
        dimensions[size],
      )}
    />
  )
}

/** Centered spinner for a whole page or section. */
export function PageLoader() {
  return (
    <div className="flex justify-center py-20">
      <Spinner size="lg" />
    </div>
  )
}
