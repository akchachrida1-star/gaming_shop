import { useState } from 'react'
import { Button } from '../../../../components/ui/Button'
import { ErrorMessage } from '../../../../components/ui/ErrorMessage'
import { Input } from '../../../../components/ui/Input'
import { Select } from '../../../../components/ui/Select'
import { getErrorMessage } from '../../../../lib/utils'
import { usePlatforms } from '../../../platforms/hooks/usePlatforms'
import { gameToForm, toGamePayload, type GameFormValues } from '../adminForm'
import { useDeleteGameDetail, useSaveGameDetail } from '../hooks/useProductMutations'
import type { GameDetail } from '../types/product.types'

export function GameDetailForm({ productId, game }: { productId: number; game: GameDetail | null }) {
  const { data: platforms = [] } = usePlatforms()
  const save = useSaveGameDetail()
  const remove = useDeleteGameDetail()
  const [values, setValues] = useState<GameFormValues>(() => gameToForm(game))
  const [platformError, setPlatformError] = useState('')
  const [saved, setSaved] = useState(false)

  function change(field: keyof GameFormValues, value: string) {
    setValues((current) => ({ ...current, [field]: value }))
    setPlatformError('')
    setSaved(false)
  }

  function handleSubmit(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!values.platform_id) return setPlatformError('Choose a platform')
    save.mutate(
      { productId, exists: game !== null, payload: toGamePayload(values) },
      { onSuccess: () => setSaved(true) },
    )
  }

  function handleRemove() {
    if (window.confirm('Remove the game information of this product?')) {
      remove.mutate(productId, { onSuccess: () => setValues(gameToForm(null)) })
    }
  }

  const error = save.error ?? remove.error

  return (
    <section className="space-y-4 rounded-card border border-border bg-surface p-5 shadow-card">
      <div>
        <h2 className="text-lg font-bold">Game details</h2>
        <p className="text-sm text-text-secondary">
          Only for video games: platform, genre, publisher… Leave empty for other products.
        </p>
      </div>
      {error != null && <ErrorMessage message={getErrorMessage(error)} />}
      <form onSubmit={handleSubmit} noValidate className="grid gap-4 sm:grid-cols-2">
        <div>
          <Select
            label="Platform"
            value={values.platform_id}
            onChange={(e) => change('platform_id', e.target.value)}
          >
            <option value="">Choose a platform…</option>
            {platforms.map((platform) => (
              <option key={platform.id} value={platform.id}>
                {platform.name}
              </option>
            ))}
          </Select>
          {platformError && <p className="mt-1 text-xs text-danger-text">{platformError}</p>}
        </div>
        <Input label="Edition" value={values.edition} onChange={(e) => change('edition', e.target.value)} />
        <Input label="Genre" value={values.genre} onChange={(e) => change('genre', e.target.value)} />
        <Input
          label="Release date"
          type="date"
          value={values.release_date}
          onChange={(e) => change('release_date', e.target.value)}
        />
        <Input label="Publisher" value={values.publisher} onChange={(e) => change('publisher', e.target.value)} />
        <Input label="Developer" value={values.developer} onChange={(e) => change('developer', e.target.value)} />
        <div className="flex flex-wrap items-center gap-3 sm:col-span-2">
          <Button type="submit" variant="secondary" loading={save.isPending}>
            {game ? 'Save game details' : 'Add game details'}
          </Button>
          {game && (
            <Button variant="danger" loading={remove.isPending} onClick={handleRemove}>
              Remove
            </Button>
          )}
          {saved && !save.isPending && <span className="text-sm text-success-text">Saved.</span>}
        </div>
      </form>
    </section>
  )
}
