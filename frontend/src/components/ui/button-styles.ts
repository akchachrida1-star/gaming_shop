import { cn } from '../../lib/utils'

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger'
export type ButtonSize = 'sm' | 'md' | 'lg'

const base =
  'inline-flex items-center justify-center gap-2 rounded-lg font-semibold transition-colors ' +
  'disabled:cursor-not-allowed disabled:opacity-50'

const variants: Record<ButtonVariant, string> = {
  primary: 'bg-primary text-white hover:bg-primary-hover disabled:hover:bg-primary',
  secondary:
    'border border-border-strong bg-surface text-text-primary hover:bg-surface-muted disabled:hover:bg-surface',
  ghost: 'text-text-secondary hover:bg-primary-soft hover:text-primary-hover',
  // outlined, not solid: with a red brand a solid red "Delete" would look like the main action
  danger:
    'border border-danger/50 bg-surface text-danger-text hover:bg-danger-soft disabled:hover:bg-surface',
}

const sizes: Record<ButtonSize, string> = {
  sm: 'px-3 py-1.5 text-sm',
  md: 'px-4 py-2 text-sm',
  lg: 'px-6 py-3 text-base',
}

interface ButtonStyleOptions {
  variant?: ButtonVariant
  size?: ButtonSize
  className?: string
}

/** Same look for <button> and for <Link> styled as a button. */
export function buttonStyles({ variant = 'primary', size = 'md', className }: ButtonStyleOptions = {}) {
  return cn(base, variants[variant], sizes[size], className)
}
