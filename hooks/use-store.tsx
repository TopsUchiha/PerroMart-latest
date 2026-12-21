'use client'

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { clampQuantity, cartTotals, resolveCart, type CartLine } from '@/lib/cart'
import { catalog } from '@/services/catalog'
import type { CartItem } from '@/types'

const CART_KEY = 'perromart.cart.v1'
const WISHLIST_KEY = 'perromart.wishlist.v1'

interface StoreContextValue {
  ready: boolean
  lines: CartLine[]
  totals: ReturnType<typeof cartTotals>
  addItem: (productId: string, variantId: string, quantity?: number) => boolean
  updateQuantity: (productId: string, variantId: string, quantity: number) => void
  removeItem: (productId: string, variantId: string) => void
  clearCart: () => void
  wishlist: string[]
  toggleWishlist: (productId: string) => boolean
  isWishlisted: (productId: string) => boolean
}

const StoreContext = createContext<StoreContextValue | null>(null)

function readStorage<T>(key: string, guard: (v: unknown) => v is T, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key)
    if (!raw) return fallback
    const parsed: unknown = JSON.parse(raw)
    return guard(parsed) ? parsed : fallback
  } catch {
    return fallback
  }
}

const isCartItems = (v: unknown): v is CartItem[] =>
  Array.isArray(v) &&
  v.every((i) => i && typeof i.productId === 'string' && typeof i.variantId === 'string' && typeof i.quantity === 'number')
const isStringArray = (v: unknown): v is string[] => Array.isArray(v) && v.every((i) => typeof i === 'string')

export function StoreProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([])
  const [wishlist, setWishlist] = useState<string[]>([])
  const [ready, setReady] = useState(false)

  useEffect(() => {
    setItems(readStorage(CART_KEY, isCartItems, []))
    setWishlist(readStorage(WISHLIST_KEY, isStringArray, []))
    setReady(true)
  }, [])

  useEffect(() => {
    if (ready) window.localStorage.setItem(CART_KEY, JSON.stringify(items))
  }, [items, ready])

  useEffect(() => {
    if (ready) window.localStorage.setItem(WISHLIST_KEY, JSON.stringify(wishlist))
  }, [wishlist, ready])

  const lines = useMemo(() => resolveCart(items), [items])
  const totals = useMemo(() => cartTotals(lines), [lines])

  const addItem = useCallback((productId: string, variantId: string, quantity = 1) => {
    const variant = catalog.productById(productId)?.variants.find((v) => v.id === variantId)
    if (!variant || variant.stock <= 0 || !(variant.price > 0)) return false
    setItems((prev) => {
      const existing = prev.find((i) => i.productId === productId && i.variantId === variantId)
      if (existing) {
        return prev.map((i) =>
          i === existing ? { ...i, quantity: clampQuantity(i.quantity + quantity, variant.stock) } : i,
        )
      }
      return [...prev, { productId, variantId, quantity: clampQuantity(quantity, variant.stock) }]
    })
    return true
  }, [])

  const updateQuantity = useCallback((productId: string, variantId: string, quantity: number) => {
    const variant = catalog.productById(productId)?.variants.find((v) => v.id === variantId)
    if (!variant) return
    setItems((prev) =>
      prev.map((i) =>
        i.productId === productId && i.variantId === variantId ? { ...i, quantity: clampQuantity(quantity, variant.stock) } : i,
      ),
    )
  }, [])

  const removeItem = useCallback((productId: string, variantId: string) => {
    setItems((prev) => prev.filter((i) => !(i.productId === productId && i.variantId === variantId)))
  }, [])

  const clearCart = useCallback(() => setItems([]), [])

  const toggleWishlist = useCallback((productId: string) => {
    let added = false
    setWishlist((prev) => {
      added = !prev.includes(productId)
      return added ? [...prev, productId] : prev.filter((id) => id !== productId)
    })
    return added
  }, [])

  const isWishlisted = useCallback((productId: string) => wishlist.includes(productId), [wishlist])

  const value = useMemo(
    () => ({ ready, lines, totals, addItem, updateQuantity, removeItem, clearCart, wishlist, toggleWishlist, isWishlisted }),
    [ready, lines, totals, addItem, updateQuantity, removeItem, clearCart, wishlist, toggleWishlist, isWishlisted],
  )

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}

export function useStore() {
  const ctx = useContext(StoreContext)
  if (!ctx) throw new Error('useStore must be used within StoreProvider')
  return ctx
}
