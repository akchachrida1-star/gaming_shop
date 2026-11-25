import { useState } from 'react'
import { cn, resolveImageUrl } from '../../../lib/utils'

interface ProductPictureProps {
  url?: string
  alt: string
  className?: string
}

/** Product image with a placeholder when there is none or it fails to load. */
export function ProductPicture({ url, alt, className }: ProductPictureProps) {
  const [failedUrl, setFailedUrl] = useState<string | null>(null)

  if (!url || failedUrl === url) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={cn('flex items-center justify-center bg-slate-800 text-slate-600', className)}
      >
        <svg viewBox="0 0 24 24" className="h-1/4 w-1/4" fill="none" stroke="currentColor" strokeWidth="1.5">
          <rect x="3" y="5" width="18" height="14" rx="2" />
          <circle cx="9" cy="10" r="1.5" />
          <path d="m21 16-5-5-8 8" />
        </svg>
      </div>
    )
  }

  return (
    <img
      src={resolveImageUrl(url)}
      alt={alt}
      loading="lazy"
      onError={() => setFailedUrl(url)}
      className={cn('object-cover', className)}
    />
  )
}
