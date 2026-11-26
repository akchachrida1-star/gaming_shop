import { useRef, useState } from 'react'
import { Button } from '../../../components/ui/Button'
import { ErrorMessage } from '../../../components/ui/ErrorMessage'
import { Input } from '../../../components/ui/Input'
import { getErrorMessage, resolveImageUrl } from '../../../lib/utils'
import {
  useAddProductImage,
  useDeleteProductImage,
  useUpdateProductImage,
  useUploadProductImage,
} from '../hooks/useProductMutations'
import type { ProductImage } from '../types/product.types'

const MAX_BYTES = 5 * 1024 * 1024
const ACCEPTED = ['image/jpeg', 'image/png', 'image/webp']

type Mode = 'file' | 'url'

export function ProductImagesManager({ productId, images }: { productId: number; images: ProductImage[] }) {
  const add = useAddProductImage()
  const upload = useUploadProductImage()
  const update = useUpdateProductImage()
  const remove = useDeleteProductImage()
  const [url, setUrl] = useState('')
  const [alt, setAlt] = useState('')
  const [primary, setPrimary] = useState(false)
  const [urlError, setUrlError] = useState('')
  const [mode, setMode] = useState<Mode>('file')
  const [file, setFile] = useState<File | null>(null)
  const [fileError, setFileError] = useState('')
  const fileInput = useRef<HTMLInputElement>(null)

  const error = add.error ?? upload.error ?? update.error ?? remove.error
  const busy = add.isPending || upload.isPending || update.isPending || remove.isPending
  const sorted = [...images].sort((a, b) => a.display_order - b.display_order || a.id - b.id)

  function reset() {
    setUrl('')
    setAlt('')
    setPrimary(false)
    setFile(null)
    if (fileInput.current) fileInput.current.value = ''
  }

  function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const chosen = event.target.files?.[0] ?? null
    setFile(null)
    setFileError('')
    if (!chosen) return
    if (!ACCEPTED.includes(chosen.type)) return setFileError('Choose a JPEG, PNG or WebP image')
    if (chosen.size > MAX_BYTES) return setFileError('The image is larger than 5 MB')
    setFile(chosen)
  }

  function handleAdd(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    const altText = alt.trim() || null

    if (mode === 'file') {
      if (!file) return setFileError('Choose an image file')
      upload.mutate(
        { productId, file, options: { alt_text: altText, is_primary: primary, display_order: images.length } },
        { onSuccess: reset },
      )
      return
    }

    const value = url.trim()
    if (!value) return setUrlError('Enter an image URL')
    if (value.length > 500) return setUrlError('At most 500 characters')
    setUrlError('')
    add.mutate(
      {
        productId,
        payload: { image_url: value, alt_text: altText, is_primary: primary, display_order: images.length },
      },
      { onSuccess: reset },
    )
  }

  return (
    <section className="space-y-4 rounded-card border border-border bg-surface p-5 shadow-card">
      <div>
        <h2 className="text-lg font-bold">Images</h2>
        <p className="text-sm text-text-secondary">
          Upload a JPEG, PNG or WebP file (max 5 MB) or paste the URL of an image hosted elsewhere.
          The first image becomes the main one.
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
                  {image.image_url.startsWith('/uploads/') ? 'Uploaded file' : image.image_url}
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
        <div className="sm:col-span-2" role="group" aria-label="Image source">
          <div className="inline-flex rounded-lg border border-border-strong p-0.5">
            {(['file', 'url'] as const).map((value) => (
              <button
                key={value}
                type="button"
                aria-pressed={mode === value}
                onClick={() => setMode(value)}
                className={
                  'rounded-md px-3 py-1.5 text-sm font-medium transition-colors ' +
                  (mode === value ? 'bg-primary-soft text-primary-hover' : 'text-text-secondary hover:text-text-primary')
                }
              >
                {value === 'file' ? 'Upload a file' : 'Paste a URL'}
              </button>
            ))}
          </div>
        </div>
        {mode === 'file' ? (
          <div className="sm:col-span-2">
            <label htmlFor="product-image-file" className="mb-1 block text-sm font-medium">
              Image file
            </label>
            <input
              id="product-image-file"
              ref={fileInput}
              type="file"
              accept={ACCEPTED.join(',')}
              onChange={handleFileChange}
              aria-invalid={fileError ? true : undefined}
              className="block w-full text-sm file:mr-3 file:rounded-lg file:border-0 file:bg-primary-soft file:px-3 file:py-2 file:text-sm file:font-medium file:text-primary-hover"
            />
            {file && (
              <p className="mt-1 text-xs text-text-secondary">
                {file.name} · {(file.size / 1024).toFixed(0)} KB
              </p>
            )}
            {fileError && <p className="mt-1 text-xs text-danger-text">{fileError}</p>}
          </div>
        ) : (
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
        )}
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
          <Button type="submit" variant="secondary" loading={add.isPending || upload.isPending}>
            {mode === 'file' ? 'Upload image' : 'Add image'}
          </Button>
        </div>
      </form>
    </section>
  )
}
