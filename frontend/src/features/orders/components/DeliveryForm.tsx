import { Input } from '../../../components/ui/Input'
import type { DeliveryErrors, DeliveryValues } from '../delivery'

interface DeliveryFormFieldsProps {
  values: DeliveryValues
  errors: DeliveryErrors
  onChange: (field: keyof DeliveryValues, value: string) => void
}

export function DeliveryFormFields({ values, errors, onChange }: DeliveryFormFieldsProps) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <div className="sm:col-span-2">
        <Input
          label="Full name"
          autoComplete="name"
          value={values.customer_name}
          error={errors.customer_name}
          onChange={(e) => onChange('customer_name', e.target.value)}
        />
      </div>
      <Input
        label="Email"
        type="email"
        autoComplete="email"
        value={values.customer_email}
        error={errors.customer_email}
        onChange={(e) => onChange('customer_email', e.target.value)}
      />
      <Input
        label="Phone"
        type="tel"
        autoComplete="tel"
        value={values.customer_phone}
        error={errors.customer_phone}
        onChange={(e) => onChange('customer_phone', e.target.value)}
      />
      <div className="sm:col-span-2">
        <Input
          label="Delivery address"
          autoComplete="street-address"
          value={values.delivery_address}
          error={errors.delivery_address}
          onChange={(e) => onChange('delivery_address', e.target.value)}
        />
      </div>
      <Input
        label="City"
        autoComplete="address-level2"
        value={values.city}
        error={errors.city}
        onChange={(e) => onChange('city', e.target.value)}
      />
      <Input
        label="Postal code (optional)"
        autoComplete="postal-code"
        value={values.postal_code}
        onChange={(e) => onChange('postal_code', e.target.value)}
      />
    </div>
  )
}
