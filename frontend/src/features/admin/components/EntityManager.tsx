import { useState } from 'react'
import { Button } from '../../../components/ui/Button'
import { ErrorMessage } from '../../../components/ui/ErrorMessage'
import { Input } from '../../../components/ui/Input'
import { Select } from '../../../components/ui/Select'
import { PageLoader } from '../../../components/ui/Spinner'
import { Textarea } from '../../../components/ui/Textarea'
import { getErrorMessage } from '../../../lib/utils'

export interface FieldConfig {
  name: string
  label: string
  type?: 'text' | 'textarea' | 'select'
  required?: boolean
  maxLength?: number
  /** For selects. The first (empty) option uses `emptyLabel`. */
  options?: { value: string; label: string }[]
  emptyLabel?: string
}

export type FieldValues = Record<string, string>

export interface EntityRow {
  id: number
  title: string
  subtitle?: string | null
  /** Nesting level (categories): shown as an indent. */
  depth?: number
}

interface EntityManagerProps {
  /** Page title, e.g. "Brands". */
  title: string
  /** Singular name used in messages, e.g. "brand". */
  noun: string
  rows: EntityRow[] | undefined
  loading: boolean
  loadError: unknown
  /** Form fields; may depend on the row being edited (categories exclude their own branch as a parent). */
  fieldsFor: (editingId: number | null) => FieldConfig[]
  /** Starting values: `null` means "new". */
  initialValues: (editingId: number | null) => FieldValues
  onSave: (editingId: number | null, values: FieldValues, done: () => void) => void
  saving: boolean
  saveError: unknown
  /** Called when the form opens or closes, so an old save error does not follow the admin around. */
  onResetErrors: () => void
  onDelete: (id: number) => void
  deleting: boolean
  deleteError: unknown
}

function validate(fields: FieldConfig[], values: FieldValues): FieldValues {
  const errors: FieldValues = {}
  for (const field of fields) {
    const value = (values[field.name] ?? '').trim()
    if (field.required && !value) errors[field.name] = `${field.label} is required`
    else if (field.maxLength && value.length > field.maxLength) {
      errors[field.name] = `At most ${field.maxLength} characters`
    }
  }
  return errors
}

function EntityForm({
  heading,
  fields,
  initial,
  submitLabel,
  saving,
  error,
  onSubmit,
  onCancel,
}: {
  heading: string
  fields: FieldConfig[]
  initial: FieldValues
  submitLabel: string
  saving: boolean
  error: unknown
  onSubmit: (values: FieldValues) => void
  onCancel: () => void
}) {
  const [values, setValues] = useState(initial)
  const [errors, setErrors] = useState<FieldValues>({})

  function change(name: string, value: string) {
    setValues((current) => ({ ...current, [name]: value }))
    setErrors((current) => ({ ...current, [name]: '' }))
  }

  function handleSubmit(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    const found = validate(fields, values)
    setErrors(found)
    if (Object.keys(found).length === 0) onSubmit(values)
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      aria-label={heading}
      className="mb-6 space-y-4 rounded-card border border-primary/40 bg-surface p-5 shadow-card"
    >
      <h2 className="text-lg font-bold">{heading}</h2>
      {error != null && <ErrorMessage message={getErrorMessage(error)} />}
      {fields.map((field) =>
        field.type === 'textarea' ? (
          <Textarea
            key={field.name}
            label={field.label}
            rows={3}
            value={values[field.name] ?? ''}
            error={errors[field.name] || undefined}
            onChange={(e) => change(field.name, e.target.value)}
          />
        ) : field.type === 'select' ? (
          <Select
            key={field.name}
            label={field.label}
            value={values[field.name] ?? ''}
            onChange={(e) => change(field.name, e.target.value)}
          >
            <option value="">{field.emptyLabel ?? 'None'}</option>
            {field.options?.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </Select>
        ) : (
          <Input
            key={field.name}
            label={field.label}
            value={values[field.name] ?? ''}
            error={errors[field.name] || undefined}
            onChange={(e) => change(field.name, e.target.value)}
          />
        ),
      )}
      <div className="flex gap-2">
        <Button type="submit" loading={saving}>
          {submitLabel}
        </Button>
        <Button variant="ghost" onClick={onCancel} disabled={saving}>
          Cancel
        </Button>
      </div>
    </form>
  )
}

/** List + create/edit form + delete, shared by categories, brands and platforms. */
export function EntityManager(props: EntityManagerProps) {
  const { title, noun, rows, loading, loadError } = props
  // undefined: form closed; null: creating; number: editing that row
  const [editing, setEditing] = useState<number | null | undefined>(undefined)
  const [deletedName, setDeletedName] = useState('')

  function openForm(id: number | null | undefined) {
    props.onResetErrors()
    setEditing(id)
  }

  function handleDelete(row: EntityRow) {
    if (window.confirm(`Delete the ${noun} "${row.title}"?`)) {
      setDeletedName(row.title)
      props.onDelete(row.id)
    }
  }

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-bold">{title}</h1>
        <Button onClick={() => openForm(null)} disabled={editing === null}>
          New {noun}
        </Button>
      </div>

      {editing !== undefined && (
        <EntityForm
          // a fresh form for every row, so values never leak from one edit to the next
          key={editing ?? 'new'}
          heading={editing === null ? `New ${noun}` : `Edit ${noun}`}
          fields={props.fieldsFor(editing)}
          initial={props.initialValues(editing)}
          submitLabel={editing === null ? `Create ${noun}` : 'Save changes'}
          saving={props.saving}
          error={props.saveError}
          onSubmit={(values) => props.onSave(editing, values, () => openForm(undefined))}
          onCancel={() => openForm(undefined)}
        />
      )}

      {props.deleteError != null && (
        <div className="mb-4">
          <ErrorMessage
            message={`Could not delete "${deletedName}": ${getErrorMessage(props.deleteError)}`}
          />
        </div>
      )}

      {loading && <PageLoader />}
      {loadError != null && <ErrorMessage message={getErrorMessage(loadError)} />}
      {rows &&
        (rows.length === 0 ? (
          <div className="rounded-card border border-dashed border-border-strong bg-surface py-12 text-center text-text-secondary">
            No {noun} yet.
          </div>
        ) : (
          <ul className="divide-y divide-border rounded-card border border-border bg-surface shadow-card">
            {rows.map((row) => (
              <li key={row.id} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
                <div className="min-w-0" style={{ paddingLeft: `${(row.depth ?? 0) * 1.5}rem` }}>
                  <p className="font-medium">
                    {(row.depth ?? 0) > 0 && <span aria-hidden="true">└ </span>}
                    {row.title}
                  </p>
                  {row.subtitle && <p className="text-sm text-text-secondary">{row.subtitle}</p>}
                </div>
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    variant="secondary"
                    aria-label={`Edit ${row.title}`}
                    onClick={() => openForm(row.id)}
                  >
                    Edit
                  </Button>
                  <Button
                    size="sm"
                    variant="danger"
                    aria-label={`Delete ${row.title}`}
                    disabled={props.deleting}
                    onClick={() => handleDelete(row)}
                  >
                    Delete
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        ))}
    </div>
  )
}
