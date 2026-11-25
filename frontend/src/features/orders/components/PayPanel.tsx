import { useState } from 'react'
import { Button } from '../../../components/ui/Button'
import { ErrorMessage } from '../../../components/ui/ErrorMessage'
import { formatPrice, getErrorMessage } from '../../../lib/utils'
import type { Order, PaymentMethod } from '../types/order.types'
import { canPay } from '../utils'
import { PaymentMethodPicker } from './PaymentMethodPicker'

interface PayPanelProps {
  order: Order
  onPay: (method: PaymentMethod) => void
  loading: boolean
  error: unknown
}

/** Shown only when the order still needs a payment (none paid or pending, not cancelled). */
export function PayPanel({ order, onPay, loading, error }: PayPanelProps) {
  const [method, setMethod] = useState<PaymentMethod>('cash_on_delivery')
  if (!canPay(order)) return null

  return (
    <section className="space-y-4 rounded-card border border-border bg-surface p-5 shadow-card">
      <h3 className="text-lg font-bold">Pay for this order</h3>
      {error != null && <ErrorMessage message={getErrorMessage(error)} />}
      <PaymentMethodPicker value={method} onChange={setMethod} name="pay-method" disabled={loading} />
      <Button loading={loading} onClick={() => onPay(method)}>
        Pay {formatPrice(order.total_amount)}
      </Button>
    </section>
  )
}
