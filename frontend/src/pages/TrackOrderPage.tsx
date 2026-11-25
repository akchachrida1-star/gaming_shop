import { useState, type SubmitEvent } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Button } from '../components/ui/Button'
import { ErrorMessage } from '../components/ui/ErrorMessage'
import { Input } from '../components/ui/Input'
import { OrderView } from '../features/orders/components/OrderView'
import { PayPanel } from '../features/orders/components/PayPanel'
import { usePayGuestOrder, useTrackOrder } from '../features/orders/hooks/useOrderMutations'
import type { TrackOrderPayload } from '../features/orders/types/order.types'
import { getErrorMessage } from '../lib/utils'

export function TrackOrderPage() {
  const [params] = useSearchParams()
  const [orderNumber, setOrderNumber] = useState(params.get('order') ?? '')
  const [email, setEmail] = useState('')
  // what the visitor typed when the lookup worked: needed again to pay
  const [access, setAccess] = useState<TrackOrderPayload | null>(null)
  const track = useTrackOrder()
  const pay = usePayGuestOrder()

  function lookup(payload: TrackOrderPayload) {
    track.mutate(payload, { onSuccess: () => setAccess(payload) })
  }

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    pay.reset()
    lookup({ order_number: orderNumber.trim().toUpperCase(), email: email.trim() })
  }

  const order = track.data

  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="text-3xl font-bold">Track your order</h1>
      <p className="mt-1 text-sm text-text-secondary">
        Enter the order number and the email address used at checkout.
      </p>

      <form
        onSubmit={handleSubmit}
        className="mt-6 space-y-4 rounded-card border border-border bg-surface p-6 shadow-card"
      >
        {track.isError && <ErrorMessage message={getErrorMessage(track.error)} />}
        <Input
          label="Order number"
          placeholder="GS-250101-ABC234"
          required
          value={orderNumber}
          onChange={(e) => setOrderNumber(e.target.value)}
        />
        <Input
          label="Email"
          type="email"
          autoComplete="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <Button type="submit" loading={track.isPending && !order} className="w-full sm:w-auto">
          Track order
        </Button>
      </form>

      {order && (
        <div className="mt-8 space-y-6">
          <OrderView order={order} />
          <PayPanel
            order={order}
            loading={pay.isPending}
            error={pay.error}
            onPay={(method) => {
              if (!access) return
              pay.mutate({ access, method }, { onSuccess: () => lookup(access) })
            }}
          />
        </div>
      )}
    </div>
  )
}
