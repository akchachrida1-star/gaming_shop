import { useId, type SelectHTMLAttributes } from 'react'
import { cn } from '../../lib/utils'

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label: string
}

export function Select({ label, id, className, children, ...props }: SelectProps) {
  const generatedId = useId()
  const selectId = id ?? generatedId

  return (
    <div>
      <label htmlFor={selectId} className="mb-1 block text-sm font-medium text-slate-300">
        {label}
      </label>
      <select
        id={selectId}
        className={cn(
          'w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-slate-100',
          'focus:border-indigo-400 focus:outline-none',
          className,
        )}
        {...props}
      >
        {children}
      </select>
    </div>
  )
}
