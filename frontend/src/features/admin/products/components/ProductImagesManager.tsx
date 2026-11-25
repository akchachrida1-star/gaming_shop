import { useState } from 'react'
import { Button } from '../../../../components/ui/Button'
import { ErrorMessage } from '../../../../components/ui/ErrorMessage'
import { Input } from '../../../../components/ui/Input'
import { getErrorMessage, resolveImageUrl } from '../../../../lib/utils'
import {
  useAddProductImage,
  useDeleteProductImage,
  useUpdateProductImage,
} from '../hooks/useProductMutations'
import type { ProductImage } from '../types/product.types'

export function ProductImagesManager({ productId, images }: { productId: number; images: ProductImage[] }) {
  const add = useAddProductImage()
  const update = useUpdateProductImage()
  const remove = useDeleteProductImage()
  const [url, setUrl] = useState('')
  const [alt, setAlt] = useState('')
  const [primary, setPrimary] = useState(false)
  const [urlError, setUrlError] = useState('')

  const error = add.error ?? update.error ?? remove.error
  const busy = add.isPending || update.isPending || remove.isPending
  const sorted = [...images].sort((a, b) => a.display_order - b.display_order || a.id - b.id)

  function handleAdd(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    const value = url.trim()
    if (!value) return setUrlError('Enter an image URL')
    if (value.length > 500) return setUrlError('At most 500 characters')
    setUrlError('')
    add.mutate(
      {
        productId,
        payload: {
          image_url: value,
          alt_text: alt.trim() || null,
          is_primary: primary,
          display_order: images.length,
        },
      },
      {
        onSuccess: () => {
          setUrl('')
          setAlt('')
          setPrimary(false)
        },
      },
    )
  }

  return (
    <section className="space-y-4 rounded-card border border-border bg-surface p-5 shadow-card">
      <div>
        <h2 className="text-lg font-bold">Images</h2>
        <p className="text-sm text-text-secondary">
          Paste the URL of an image that is already hosted (there is no upload endpoint yet). The
          first image becomes the main one.
        </p>
      </div>
      {error != null && <ErrorMessage message={getErrorMessage(error)} />}

      {sorted.length === 0 ? (
        <p className="text-sm text-text-secondary">No images yet.</p>
      ) : (
        <ul className="divide-y divide-border">
          {sorted.map((image) => (
            <li key={image.id} className="flex flex-wrap items-center gap-3 py-3">
              <img
                src={resolveImageUrl(image.image_url)}
                alt={image.alt_text ?? ''}
                className="h-16 w-16 shrink-0 rounded-lg border border-border object-cover"
              />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">{image.alt_text || 'No description'}</p>
                <p className="truncate text-xs text-text-secondary">
                  {image.image_url.startsWith('data:') ? 'Embedded image' : image.image_url}
                </p>
                {image.is_primary && (
                  <span className="mt-1 inline-flex rounded-full bg-primary-soft px-2 py-0.5 text-xs font-semibold text-primary-hover">
                    Main image
                  </span>
                )}
              </div>
              <div className="flex gap-2">
                {!image.is_primary && (
                  <Button
                    size="sm"
                    variant="secondary"
                    disabled={busy}
                    onClick={() =>
                      update.mutate({ productId, imageId: image.id, payload: { is_primary: true } })
                    }
                  >
                    Make main
                  </Button>
                )}
                <Button
                  size="sm"
                  variant="danger"
                  disabled={busy}
                  aria-label={`Delete image ${image.alt_text ?? image.id}`}
                  onClick={() => {
                    if (window.confirm('Delete this image?')) {
                      remove.mutate({ productId, imageId: image.id })
                    }
                  }}
                >
                  Delete
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <form onSubmit={handleAdd} noValidate className="grid gap-3 border-t border-border pt-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <Input
            label="Image URL"
            placeholder="https://…"
            value={url}
            error={urlError}
            onChange={(e) => {
              setUrl(e.target.value)
              setUrlError('')
            }}
          />
        </div>
        <Input label="Description (alt text)" value={alt} onChange={(e) => setAlt(e.target.value)} />
        <label className="flex items-center gap-2 self-end pb-2 text-sm font-medium">
          <input
            type="checkbox"
            className="h-4 w-4 accent-primary"
            checked={primary}
            onChange={(e) => setPrimary(e.target.checked)}
          />
          Make it the main image
        </label>
        <div>
          <Button type="submit" variant="secondary" loading={add.isPending}>
            Add image
          </Button>
        </div>
      </form>
    </section>
  )
}
