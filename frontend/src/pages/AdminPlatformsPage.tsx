import { EntityManager, type FieldConfig } from '../features/admin/components/EntityManager'
import {
  useCreatePlatform,
  useDeletePlatform,
  useUpdatePlatform,
} from '../features/platforms/hooks/usePlatformMutations'
import { usePlatforms } from '../features/platforms/hooks/usePlatforms'

const FIELDS: FieldConfig[] = [
  { name: 'name', label: 'Name', required: true, maxLength: 100 },
  { name: 'manufacturer', label: 'Manufacturer', maxLength: 100 },
  { name: 'description', label: 'Description', type: 'textarea' },
]

export function AdminPlatformsPage() {
  const { data: platforms, isPending, error } = usePlatforms()
  const create = useCreatePlatform()
  const update = useUpdatePlatform()
  const remove = useDeletePlatform()

  return (
    <EntityManager
      title="Platforms"
      noun="platform"
      rows={platforms?.map((platform) => ({
        id: platform.id,
        title: platform.name,
        subtitle: [platform.manufacturer, platform.description].filter(Boolean).join(' · '),
      }))}
      loading={isPending}
      loadError={error}
      fieldsFor={() => FIELDS}
      initialValues={(id) => {
        const platform = platforms?.find((p) => p.id === id)
        return {
          name: platform?.name ?? '',
          manufacturer: platform?.manufacturer ?? '',
          description: platform?.description ?? '',
        }
      }}
      onSave={(id, values, done) => {
        const payload = {
          name: values.name.trim(),
          manufacturer: values.manufacturer.trim() || null,
          description: values.description.trim() || null,
        }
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
