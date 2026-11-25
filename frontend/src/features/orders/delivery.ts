import type { DeliveryInfo } from './types/order.types'

/** Form state: every field is a plain string (postal code is optional). */
export interface DeliveryValues {
  customer_name: string
  customer_email: string
  customer_phone: string
  delivery_address: string
  city: string
  postal_code: string
}

export type DeliveryErrors = Partial<Record<keyof DeliveryValues, string>>

export const EMPTY_DELIVERY: DeliveryValues = {
  customer_name: '',
  customer_email: '',
  customer_phone: '',
  delivery_address: '',
  city: '',
  postal_code: '',
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

/** Same limits as the API (DeliveryInfo), so the user sees the problem before sending. */
export function validateDelivery(values: DeliveryValues): DeliveryErrors {
  const errors: DeliveryErrors = {}
  if (values.customer_name.trim().length < 2) errors.customer_name = 'Enter your full name'
  if (!EMAIL.test(values.customer_email.trim())) errors.customer_email = 'Enter a valid email address'
  if (values.customer_phone.trim().length < 6) errors.customer_phone = 'Enter a valid phone number'
  if (values.delivery_address.trim().length < 5) errors.delivery_address = 'Enter your full street address'
  if (values.city.trim().length < 1) errors.city = 'Enter your city'
  return errors
}

export function toDeliveryInfo(values: DeliveryValues): DeliveryInfo {
  return {
    customer_name: values.customer_name.trim(),
    customer_email: values.customer_email.trim(),
    customer_phone: values.customer_phone.trim(),
    delivery_address: values.delivery_address.trim(),
    city: values.city.trim(),
    postal_code: values.postal_code.trim() || null,
  }
}
