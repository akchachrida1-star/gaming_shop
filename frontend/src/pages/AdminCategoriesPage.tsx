import { EntityManager, type EntityRow } from '../features/admin/components/EntityManager'
import {
  useCreateCategory,
  useDeleteCategory,
  useUpdateCategory,
} from '../features/categories/hooks/useCategoryMutations'
import { useCategoryTree } from '../features/categories/hooks/useCategories'
import type { Category, CategoryTreeNode } from '../features/categories/types/category.types'
import { collectBranchIds } from '../features/categories/utils'

/** Tree -> ordered rows (parents before their children) that keep the full category. */
function toRows(nodes: CategoryTreeNode[], depth = 0): (EntityRow & { category: Category })[] {
  return nodes.flatMap((node) => [
    { id: node.id, title: node.name, subtitle: node.description, depth, category: node },
    ...toRows(node.children, depth + 1),
  ])
}

export function AdminCategoriesPage() {
  const { data: tree, isPending, error } = useCategoryTree()
  const create = useCreateCategory()
  const update = useUpdateCategory()
  const remove = useDeleteCategory()
  const rows = tree ? toRows(tree) : undefined

  return (
    <EntityManager
      title="Categories"
      noun="category"
      rows={rows}
      loading={isPending}
      loadError={error}
      fieldsFor={(editingId) => {
        // a category cannot be moved under itself or one of its own subcategories
        const blocked = new Set(editingId === null || !tree ? [] : collectBranchIds(tree, editingId))
        return [
          { name: 'name', label: 'Name', required: true, maxLength: 100 },
          {
            name: 'parent_id',
            label: 'Parent category',
            type: 'select',
            emptyLabel: 'None (top level)',
            options: (rows ?? [])
              .filter((row) => !blocked.has(row.id))
              .map((row) => ({ value: String(row.id), label: '  '.repeat(row.depth ?? 0) + row.title })),
          },
          { name: 'description', label: 'Description', type: 'textarea' },
        ]
      }}
      initialValues={(id) => {
        const category = rows?.find((row) => row.id === id)?.category
        return {
          name: category?.name ?? '',
          parent_id: category?.parent_id == null ? '' : String(category.parent_id),
          description: category?.description ?? '',
        }
      }}
      onSave={(id, values, done) => {
        const payload = {
          name: values.name.trim(),
          description: values.description.trim() || null,
          parent_id: values.parent_id ? Number(values.parent_id) : null,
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
