import type { PaymentMethod } from '../types/order.types'
import { PAYMENT_METHOD_LABEL, PAYMENT_METHODS } from '../utils'

const HINT: Record<PaymentMethod, string> = {
  cash_on_delivery: 'Pay in cash when your order arrives.',
  card: 'We confirm your card payment after the order is placed.',
}

interface PaymentMethodPickerProps {
  value: PaymentMethod
  onChange: (method: PaymentMethod) => void
  name?: string
  disabled?: boolean
}

export function PaymentMethodPicker({
  value,
  onChange,
  name = 'payment-method',
  disabled = false,
}: PaymentMethodPickerProps) {
  return (
    <fieldset disabled={disabled} className="space-y-2">
      <legend className="mb-1 text-sm font-medium">Payment method</legend>
      {PAYMENT_METHODS.map((method) => (
        <label
          key={method}
          className={
            'flex cursor-pointer items-start gap-3 rounded-lg border p-3 transition-colors ' +
            (value === method
              ? 'border-primary bg-primary-soft'
              : 'border-border-strong bg-surface hover:bg-surface-muted')
          }
        >
          <input
            type="radio"
            name={name}
            value={method}
            checked={value === method}
            onChange={() => onChange(method)}
            className="mt-1 accent-primary"
          />
          <span>
            <span className="block text-sm font-semibold">{PAYMENT_METHOD_LABEL[method]}</span>
            <span className="block text-xs text-text-secondary">{HINT[method]}</span>
          </span>
        </label>
      ))}
    </fieldset>
  )
}
