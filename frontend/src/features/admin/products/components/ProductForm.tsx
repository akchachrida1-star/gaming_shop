import { useState } from 'react'
import { Button } from '../../../../components/ui/Button'
import { Input } from '../../../../components/ui/Input'
import { Select } from '../../../../components/ui/Select'
import { Textarea } from '../../../../components/ui/Textarea'
import type { Brand } from '../../../brands/types/brand.types'
import type { FlatCategory } from '../../../categories/utils'
import {
  validateProduct,
  type ProductFormErrors,
  type ProductFormValues,
} from '../adminForm'

interface ProductFormProps {
  initialValues: ProductFormValues
  categories: FlatCategory[]
  brands: Brand[]
  submitLabel: string
  submitting: boolean
  onSubmit: (values: ProductFormValues) => void
}

export function ProductForm({
  initialValues,
  categories,
  brands,
  submitLabel,
  submitting,
  onSubmit,
}: ProductFormProps) {
  const [values, setValues] = useState(initialValues)
  const [errors, setErrors] = useState<ProductFormErrors>({})

  function change<K extends keyof ProductFormValues>(field: K, value: ProductFormValues[K]) {
    setValues((current) => ({ ...current, [field]: value }))
    setErrors((current) => ({ ...current, [field]: undefined }))
  }

  function handleSubmit(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    const found = validateProduct(values)
    setErrors(found)
    if (Object.keys(found).length === 0) onSubmit(values)
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="space-y-4 rounded-card border border-border bg-surface p-5 shadow-card"
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <Input
            label="Name"
            value={values.name}
            error={errors.name}
            onChange={(e) => change('name', e.target.value)}
          />
        </div>
        <Input
          label="SKU"
          value={values.sku}
          error={errors.sku}
          onChange={(e) => change('sku', e.target.value)}
        />
        <Input
          label="Price"
          inputMode="decimal"
          placeholder="599.90"
          value={values.price}
          error={errors.price}
          onChange={(e) => change('price', e.target.value)}
        />
        <Input
          label="Stock quantity"
          inputMode="numeric"
          value={values.stock_quantity}
          error={errors.stock_quantity}
          onChange={(e) => change('stock_quantity', e.target.value)}
        />
        <div>
          <Select
            label="Category"
            value={values.category_id}
            aria-invalid={errors.category_id ? true : undefined}
            onChange={(e) => change('category_id', e.target.value)}
          >
            <option value="">Choose a category…</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {'  '.repeat(category.depth)}
                {category.name}
              </option>
            ))}
          </Select>
          {errors.category_id && <p className="mt-1 text-xs text-danger-text">{errors.category_id}</p>}
        </div>
        <Select label="Brand" value={values.brand_id} onChange={(e) => change('brand_id', e.target.value)}>
          <option value="">No brand</option>
          {brands.map((brand) => (
            <option key={brand.id} value={brand.id}>
              {brand.name}
            </option>
          ))}
        </Select>
        <label className="flex items-center gap-2 self-end pb-2 text-sm font-medium">
          <input
            type="checkbox"
            className="h-4 w-4 accent-primary"
            checked={values.is_active}
            onChange={(e) => change('is_active', e.target.checked)}
          />
          Active (visible in the shop)
        </label>
        <div className="sm:col-span-2">
          <Textarea
            label="Description"
            rows={5}
            value={values.description}
            onChange={(e) => change('description', e.target.value)}
          />
        </div>
      </div>
      <Button type="submit" loading={submitting}>
        {submitLabel}
      </Button>
    </form>
  )
}
