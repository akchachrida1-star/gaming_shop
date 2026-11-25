import { useId, type TextareaHTMLAttributes } from 'react'
import { cn } from '../../lib/utils'

interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label: string
  error?: string
}

export function Textarea({ label, error, id, className, ...props }: TextareaProps) {
  const generatedId = useId()
  const textareaId = id ?? generatedId

  return (
    <div>
      <label htmlFor={textareaId} className="mb-1 block text-sm font-medium text-text-primary">
        {label}
      </label>
      <textarea
        id={textareaId}
        aria-invalid={error ? true : undefined}
        className={cn(
          'w-full rounded-lg border bg-surface px-3 py-2 text-sm text-text-primary placeholder:text-text-secondary',
          'focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/25',
          error ? 'border-danger' : 'border-border-strong',
          className,
        )}
        {...props}
      />
      {error && <p className="mt-1 text-xs text-danger-text">{error}</p>}
    </div>
  )
}
