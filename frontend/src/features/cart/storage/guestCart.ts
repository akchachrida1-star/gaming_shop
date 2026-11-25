import type { GuestCartItem, StockInfo } from '../types/cart.types'

/**
 * Guest cart in localStorage, exposed as an external store so React components
 * (via useSyncExternalStore) re-render when it changes, even from another tab.
 */

const KEY = 'gaming-shop.cart'
const MAX_QUANTITY = 99
const EMPTY: GuestCartItem[] = []

// localStorage can throw (private mode, blocked): keep a copy in memory as fallback
let memoryRaw: string | null = null
let cachedRaw: string | null | undefined
let cachedItems: GuestCartItem[] = EMPTY
const listeners = new Set<() => void>()

function readRaw(): string | null {
  try {
    return localStorage.getItem(KEY)
  } catch {
    return memoryRaw
  }
}

function writeRaw(raw: string | null): void {
  memoryRaw = raw
  try {
    if (raw === null) localStorage.removeItem(KEY)
    else localStorage.setItem(KEY, raw)
  } catch {
    // storage unavailable: the in-memory copy still works for this session
  }
  listeners.forEach((listener) => listener())
}

function isValidItem(value: unknown): value is GuestCartItem {
  if (typeof value !== 'object' || value === null) return false
  const { product_id, quantity } = value as Record<string, unknown>
  return (
    Number.isInteger(product_id) &&
    (product_id as number) > 0 &&
    Number.isInteger(quantity) &&
    (quantity as number) > 0
  )
}

function parse(raw: string | null): GuestCartItem[] {
  if (!raw) return EMPTY
  try {
    const data: unknown = JSON.parse(raw)
    if (!Array.isArray(data)) return EMPTY
    // never trust what is in storage: validate and cap every item
    return data
      .filter(isValidItem)
      .map((item) => ({ product_id: item.product_id, quantity: Math.min(item.quantity, MAX_QUANTITY) }))
  } catch {
    return EMPTY
  }
}

/** Stable snapshot: the same array instance until the stored data really changes. */
export function getGuestItems(): GuestCartItem[] {
  const raw = readRaw()
  if (raw !== cachedRaw) {
    cachedRaw = raw
    cachedItems = parse(raw)
  }
  return cachedItems
}

export function subscribeGuestCart(callback: () => void): () => void {
  listeners.add(callback)
  const onStorage = (event: StorageEvent) => {
    if (event.key === KEY || event.key === null) callback()
  }
  window.addEventListener('storage', onStorage) // other tabs
  return () => {
    listeners.delete(callback)
    window.removeEventListener('storage', onStorage)
  }
}

function save(items: GuestCartItem[]): void {
  writeRaw(items.length > 0 ? JSON.stringify(items) : null)
}

function assertStock(product: StockInfo, quantity: number): void {
  if (quantity > product.stock_quantity) {
    throw new Error(`Only ${product.stock_quantity} unit(s) of '${product.name}' in stock`)
  }
  if (quantity > MAX_QUANTITY) {
    throw new Error(`You can order at most ${MAX_QUANTITY} units of '${product.name}'`)
  }
}

/** Adds to the existing quantity. Throws when stock would be exceeded (same rule as the API). */
export function addGuestItem(product: StockInfo, quantity: number): void {
  const items = [...getGuestItems()]
  const index = items.findIndex((item) => item.product_id === product.id)
  const nextQuantity = (index >= 0 ? items[index].quantity : 0) + quantity
  assertStock(product, nextQuantity)

  if (index >= 0) items[index] = { product_id: product.id, quantity: nextQuantity }
  else items.push({ product_id: product.id, quantity: nextQuantity })
  save(items)
}

export function setGuestQuantity(product: StockInfo, quantity: number): void {
  assertStock(product, quantity)
  save(
    getGuestItems().map((item) =>
      item.product_id === product.id ? { ...item, quantity } : item,
    ),
  )
}

export function removeGuestItem(productId: number): void {
  const items = getGuestItems()
  if (items.some((item) => item.product_id === productId)) {
    save(items.filter((item) => item.product_id !== productId))
  }
}

export function clearGuestCart(): void {
  if (getGuestItems().length > 0) save([])
}
