import { Link, useParams } from 'react-router-dom'
import { ErrorMessage } from '../components/ui/ErrorMessage'
import { PageLoader } from '../components/ui/Spinner'
import { OrderStatusActions, PaymentActions } from '../features/orders/components/AdminOrderActions'
import { OrderView } from '../features/orders/components/OrderView'
import { useAdminOrder } from '../features/orders/hooks/useAdminOrders'
import { getErrorMessage } from '../lib/utils'

export function AdminOrderDetailsPage() {
  const orderId = Number(useParams().orderId)
  const { data: order, isPending, isError, error } = useAdminOrder(orderId)

  return (
    <div className="max-w-3xl">
      <Link to="/admin/orders" className="text-sm font-medium text-primary-hover hover:underline">
        ← Orders
      </Link>
      <div className="mt-4 space-y-6">
        {isPending && <PageLoader />}
        {isError && <ErrorMessage message={getErrorMessage(error)} />}
        {order && (
          <>
            <OrderStatusActions order={order} />
            <OrderView order={order} paymentActions={(payment) => <PaymentActions payment={payment} />} />
          </>
        )}
      </div>
    </div>
  )
}
