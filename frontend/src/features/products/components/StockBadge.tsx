import { cn } from '../../../lib/utils'
import { getStockStatus } from '../utils'

const tones = {
  ok: 'bg-emerald-500/15 text-emerald-300',
  low: 'bg-amber-500/15 text-amber-300',
  out: 'bg-red-500/15 text-red-300',
}

export function StockBadge({ quantity }: { quantity: number }) {
  const { label, tone } = getStockStatus(quantity)
  return (
    <span className={cn('inline-block rounded-full px-2.5 py-0.5 text-xs font-medium', tones[tone])}>
      {label}
    </span>
  )
}
