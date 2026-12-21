'use client'

import { useState } from 'react'
import { Heart, Minus, Plus, ShoppingBag } from 'lucide-react'
import { toast } from 'sonner'
import { shippingConfig } from '@/data/site'
import { useStore } from '@/hooks/use-store'
import { MAX_QUANTITY_PER_LINE } from '@/lib/cart'
import { formatPrice } from '@/lib/format'
import { cn } from '@/lib/utils'
import { defaultVariant } from '@/services/catalog'
import type { Product } from '@/types'

export function PurchasePanel({ product }: { product: Product }) {
  const { addItem, toggleWishlist, isWishlisted } = useStore()
  const [variantId, setVariantId] = useState(defaultVariant(product).id)
  const [qty, setQty] = useState(1)
  const variant = product.variants.find((v) => v.id === variantId) ?? product.variants[0]
  const max = Math.min(MAX_QUANTITY_PER_LINE, variant.stock)
  const saved = isWishlisted(product.id)
  const soldOut = variant.stock <= 0

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-baseline gap-3">
        <p className="font-serif text-3xl">{formatPrice(variant.price)}</p>
        {variant.compareAtPrice && variant.compareAtPrice > variant.price && <p className="text-muted-foreground line-through">{formatPrice(variant.compareAtPrice)}</p>}
      </div>

      {product.variants.length > 1 && (
        <fieldset className="flex flex-col gap-3">
          <legend className="mb-3 text-sm font-medium">
            {product.variantLabel}: <span className="font-normal text-muted-foreground">{variant.label}</span>
          </legend>
          <div className="flex flex-wrap gap-2">
            {product.variants.map((v) => (
              <label
                key={v.id}
                className={cn(
                  'relative cursor-pointer rounded-md border px-4 py-2 text-sm transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring',
                  v.id === variantId ? 'border-foreground bg-foreground text-background' : 'border-border hover:border-foreground/50',
                  v.stock <= 0 && 'text-muted-foreground line-through',
                )}
              >
                <input
                  type="radio"
                  name="variant"
                  value={v.id}
                  checked={v.id === variantId}
                  onChange={() => {
                    setVariantId(v.id)
                    setQty(1)
                  }}
                  className="sr-only"
                />
                {v.label}
                {v.stock <= 0 && <span className="sr-only"> (out of stock)</span>}
              </label>
            ))}
          </div>
        </fieldset>
      )}

      <p className={cn('text-sm', soldOut ? 'text-destructive' : variant.stock <= 5 ? 'text-foreground' : 'text-muted-foreground')}>
        {soldOut ? 'Out of stock' : variant.stock <= 5 ? `Only ${variant.stock} left in stock` : 'In stock, ready to dispatch'}
      </p>

      <div className="flex flex-wrap gap-3">
        <div className="flex h-12 items-center rounded-md border border-input">
          <button type="button" aria-label="Decrease quantity" disabled={qty <= 1 || soldOut} onClick={() => setQty((q) => Math.max(1, q - 1))} className="inline-flex size-12 items-center justify-center disabled:opacity-40">
            <Minus className="size-4" />
          </button>
          <output aria-live="polite" aria-label="Quantity" className="w-8 text-center text-sm">
            {qty}
          </output>
          <button type="button" aria-label="Increase quantity" disabled={qty >= max || soldOut} onClick={() => setQty((q) => Math.min(max, q + 1))} className="inline-flex size-12 items-center justify-center disabled:opacity-40">
            <Plus className="size-4" />
          </button>
        </div>
        <button
          type="button"
          disabled={soldOut}
          onClick={() => {
            if (addItem(product.id, variant.id, qty)) toast.success(`${product.name} added to your bag`)
            else toast.error('We couldn’t add that quantity — please check stock.')
          }}
          className="inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-md bg-primary px-7 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-50"
        >
          <ShoppingBag className="size-4" aria-hidden />
          {soldOut ? 'Out of stock' : 'Add to bag'}
        </button>
        <button
          type="button"
          aria-pressed={saved}
          aria-label={saved ? 'Remove from wishlist' : 'Save to wishlist'}
          onClick={() => {
            toggleWishlist(product.id)
            toast(saved ? 'Removed from your wishlist' : 'Saved to your wishlist')
          }}
          className="inline-flex size-12 items-center justify-center rounded-md border border-input hover:bg-muted"
        >
          <Heart className={cn('size-5', saved && 'fill-primary text-primary')} />
        </button>
      </div>
      <p className="text-xs text-muted-foreground">
        SKU {variant.sku}
        {shippingConfig.freeStandardThreshold !== null && ` · Free standard UK delivery over £${shippingConfig.freeStandardThreshold}`}
      </p>
    </div>
  )
}
