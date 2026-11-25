import { useState } from 'react'
import { cn } from '../../../lib/utils'
import type { ProductImage } from '../types/product.types'
import { getPrimaryImage } from '../utils'
import { ProductPicture } from './ProductPicture'

interface ProductGalleryProps {
  images: ProductImage[]
  name: string
}

export function ProductGallery({ images, name }: ProductGalleryProps) {
  const [selectedId, setSelectedId] = useState<number | null>(null)
  const selected = images.find((image) => image.id === selectedId) ?? getPrimaryImage(images)

  return (
    <div className="space-y-3">
      <ProductPicture
        url={selected?.image_url}
        alt={selected?.alt_text ?? name}
        className="aspect-square w-full rounded-xl border border-slate-800"
      />
      {images.length > 1 && (
        <div className="flex gap-3 overflow-x-auto">
          {images.map((image) => (
            <button
              key={image.id}
              type="button"
              onClick={() => setSelectedId(image.id)}
              aria-label={`Show image ${image.display_order + 1}`}
              className={cn(
                'h-20 w-20 shrink-0 overflow-hidden rounded-lg border-2',
                image.id === selected?.id ? 'border-indigo-400' : 'border-slate-800',
              )}
            >
              <ProductPicture
                url={image.image_url}
                alt={image.alt_text ?? name}
                className="h-full w-full"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
