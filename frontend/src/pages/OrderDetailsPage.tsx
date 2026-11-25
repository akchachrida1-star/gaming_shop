import { Link, useParams } from 'react-router-dom'
import { Button } from '../components/ui/Button'
import { ErrorMessage } from '../components/ui/ErrorMessage'
import { PageLoader } from '../components/ui/Spinner'
import { OrderView } from '../features/orders/components/OrderView'
import { PayPanel } from '../features/orders/components/PayPanel'
import { useCancelOrder, usePayOrder } from '../features/orders/hooks/useOrderMutations'
import { useMyOrder } from '../features/orders/hooks/useOrders'
import { canCancel } from '../features/orders/utils'
import { getErrorMessage } from '../lib/utils'

export function OrderDetailsPage() {
  const orderId = Number(useParams().orderId)
  const { data: order, isPending, isError, error } = useMyOrder(orderId)
  const cancel = useCancelOrder()
  const pay = usePayOrder()

  function handleCancel() {
    if (window.confirm('Cancel this order? The items go back to stock.')) {
      cancel.mutate(orderId)
    }
  }

  return (
    <div className="mx-auto max-w-3xl">
      <Link to="/orders" className="text-sm font-medium text-primary-hover hover:underline">
        ← My orders
      </Link>
      <div className="mt-4 space-y-6">
        {isPending && <PageLoader />}
        {isError && <ErrorMessage message={getErrorMessage(error)} />}
        {order && (
          <>
            {cancel.isError && <ErrorMessage message={getErrorMessage(cancel.error)} />}
            <OrderView order={order} />
            <PayPanel
              order={order}
              loading={pay.isPending}
              error={pay.error}
              onPay={(method) => pay.mutate({ orderId, method })}
            />
            {canCancel(order) && (
              <Button variant="danger" loading={cancel.isPending} onClick={handleCancel}>
                Cancel order
              </Button>
            )}
          </>
        )}
      </div>
    </div>
  )
}
