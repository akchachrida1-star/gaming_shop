import type { SubmitEvent } from 'react'
import { Button } from '../../../components/ui/Button'
import { Input } from '../../../components/ui/Input'
import { Select } from '../../../components/ui/Select'
import { useBrands } from '../../brands/hooks/useBrands'
import { useCategoryTree } from '../../categories/hooks/useCategories'
import { flattenCategoryTree } from '../../categories/utils'
import { usePlatforms } from '../../platforms/hooks/usePlatforms'
import type { ProductFilterValues, ProductSort } from '../types/product.types'

interface ProductFiltersProps {
  filters: ProductFilterValues
  onChange: (filters: ProductFilterValues) => void
}

/**
 * Uncontrolled form: inputs start from `filters` and are read on submit.
 * The parent gives it `key={JSON.stringify(filters)}` so it resets whenever the
 * URL changes (back button, "Reset", shared link).
 */
export function ProductFilters({ filters, onChange }: ProductFiltersProps) {
  const categories = useCategoryTree()
  const brands = useBrands()
  const platforms = usePlatforms()

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const text = (name: string) => {
      const value = data.get(name)
      return typeof value === 'string' && value.trim() !== '' ? value.trim() : undefined
    }
    const id = (name: string) => {
      const value = text(name)
      return value ? Number(value) : undefined
    }

    onChange({
      q: text('q'),
      category_id: id('category_id'),
      brand_id: id('brand_id'),
      platform_id: id('platform_id'),
      min_price: text('min_price'),
      max_price: text('max_price'),
      in_stock: data.get('in_stock') === 'on' ? true : undefined,
      sort: text('sort') as ProductSort | undefined,
    })
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-4 rounded-xl border border-slate-800 bg-slate-900/60 p-4"
    >
      <Input label="Search" name="q" defaultValue={filters.q ?? ''} placeholder="Name or SKU" />

      <Select label="Category" name="category_id" defaultValue={filters.category_id ?? ''}>
        <option value="">All categories</option>
        {flattenCategoryTree(categories.data ?? []).map((category) => (
          <option key={category.id} value={category.id}>
            {'— '.repeat(category.depth)}
            {category.name}
          </option>
        ))}
      </Select>

      <Select label="Platform" name="platform_id" defaultValue={filters.platform_id ?? ''}>
        <option value="">All platforms</option>
        {platforms.data?.map((platform) => (
          <option key={platform.id} value={platform.id}>
            {platform.name}
          </option>
        ))}
      </Select>

      <Select label="Brand" name="brand_id" defaultValue={filters.brand_id ?? ''}>
        <option value="">All brands</option>
        {brands.data?.map((brand) => (
          <option key={brand.id} value={brand.id}>
            {brand.name}
          </option>
        ))}
      </Select>

      <div className="grid grid-cols-2 gap-3">
        <Input
          label="Min price"
          name="min_price"
          type="number"
          min="0"
          step="0.01"
          defaultValue={filters.min_price ?? ''}
        />
        <Input
          label="Max price"
          name="max_price"
          type="number"
          min="0"
          step="0.01"
          defaultValue={filters.max_price ?? ''}
        />
      </div>

      <Select label="Sort by" name="sort" defaultValue={filters.sort ?? 'newest'}>
        <option value="newest">Newest</option>
        <option value="price_asc">Price: low to high</option>
        <option value="price_desc">Price: high to low</option>
        <option value="name">Name</option>
      </Select>

      <label className="flex items-center gap-2 text-sm text-slate-300">
        <input
          type="checkbox"
          name="in_stock"
          defaultChecked={filters.in_stock ?? false}
          className="h-4 w-4 accent-indigo-500"
        />
        In stock only
      </label>

      <div className="flex gap-2">
        <Button type="submit" className="flex-1">
          Apply
        </Button>
        <Button variant="secondary" onClick={() => onChange({})}>
          Reset
        </Button>
      </div>
    </form>
  )
}
