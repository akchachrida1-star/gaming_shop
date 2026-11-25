import { cn } from '../../lib/utils'

interface QuantityInputProps {
  value: number
  onChange: (value: number) => void
  min?: number
  max?: number
  disabled?: boolean
  label?: string
}

const stepButton =
  'flex h-9 w-9 items-center justify-center text-lg text-text-primary transition-colors ' +
  'hover:bg-surface-muted disabled:cursor-not-allowed disabled:text-border-strong disabled:hover:bg-transparent'

export function QuantityInput({
  value,
  onChange,
  min = 1,
  max = 99,
  disabled = false,
  label = 'Quantity',
}: QuantityInputProps) {
  return (
    <div
      role="group"
      aria-label={label}
      className={cn(
        'inline-flex items-center overflow-hidden rounded-lg border border-border-strong bg-surface',
        disabled && 'opacity-60',
      )}
    >
      <button
        type="button"
        aria-label="Decrease quantity"
        className={stepButton}
        disabled={disabled || value <= min}
        onClick={() => onChange(value - 1)}
      >
        −
      </button>
      <span aria-live="polite" className="w-10 text-center text-sm font-medium tabular-nums">
        {value}
      </span>
      <button
        type="button"
        aria-label="Increase quantity"
        className={stepButton}
        disabled={disabled || value >= max}
        onClick={() => onChange(value + 1)}
      >
        +
      </button>
    </div>
  )
}
