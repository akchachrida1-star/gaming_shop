import { EntityManager, type FieldConfig } from '../features/admin/components/EntityManager'
import { useBrands } from '../features/brands/hooks/useBrands'
import {
  useCreateBrand,
  useDeleteBrand,
  useUpdateBrand,
} from '../features/brands/hooks/useBrandMutations'

const FIELDS: FieldConfig[] = [
  { name: 'name', label: 'Name', required: true, maxLength: 100 },
  { name: 'description', label: 'Description', type: 'textarea' },
]

export function AdminBrandsPage() {
  const { data: brands, isPending, error } = useBrands()
  const create = useCreateBrand()
  const update = useUpdateBrand()
  const remove = useDeleteBrand()

  return (
    <EntityManager
      title="Brands"
      noun="brand"
      rows={brands?.map((brand) => ({ id: brand.id, title: brand.name, subtitle: brand.description }))}
      loading={isPending}
      loadError={error}
      fieldsFor={() => FIELDS}
      initialValues={(id) => {
        const brand = brands?.find((b) => b.id === id)
        return { name: brand?.name ?? '', description: brand?.description ?? '' }
      }}
      onSave={(id, values, done) => {
        const payload = { name: values.name.trim(), description: values.description.trim() || null }
        if (id === null) create.mutate(payload, { onSuccess: done })
        else update.mutate({ id, payload }, { onSuccess: done })
      }}
      saving={create.isPending || update.isPending}
      saveError={create.error ?? update.error}
      onResetErrors={() => {
        create.reset()
        update.reset()
      }}
      onDelete={(id) => remove.mutate(id)}
      deleting={remove.isPending}
      deleteError={remove.error}
    />
  )
}
