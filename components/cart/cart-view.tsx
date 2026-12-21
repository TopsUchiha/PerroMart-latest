'use client'

import Image from 'next/image'
import Link from 'next/link'
import { Minus, Plus, X } from 'lucide-react'
import { EmptyState, linkButton } from '@/components/shared/page-parts'
import { useStore } from '@/hooks/use-store'
import { FREE_DELIVERY_THRESHOLD, MAX_QUANTITY_PER_LINE } from '@/lib/cart'
import { formatPrice } from '@/lib/format'

export function OrderSummary({ children, delivery }: { children?: React.ReactNode; delivery?: number }) {
  const { totals } = useStore()
  const deliveryCost = delivery ?? totals.delivery
  const total = Math.round((totals.subtotal + deliveryCost) * 100) / 100
  return (
    <div className="flex flex-col gap-4 rounded-md border border-border bg-card p-6">
      <h2 className="font-serif text-2xl">Order summary</h2>
      <dl className="flex flex-col gap-2 text-sm">
        <div className="flex justify-between">
          <dt className="text-muted-foreground">Subtotal ({totals.itemCount} items)</dt>
          <dd>{formatPrice(totals.subtotal)}</dd>
        </div>
        <div className="flex justify-between">
          <dt className="text-muted-foreground">Delivery</dt>
          <dd>{deliveryCost === 0 ? 'Free' : formatPrice(deliveryCost)}</dd>
        </div>
        <div className="mt-2 flex justify-between border-t border-border pt-3 text-base font-medium">
          <dt>Total</dt>
          <dd>{formatPrice(total)}</dd>
        </div>
      </dl>
      {FREE_DELIVERY_THRESHOLD !== null && totals.subtotal < FREE_DELIVERY_THRESHOLD && totals.subtotal > 0 && (
        <p className="text-xs text-muted-foreground">Spend {formatPrice(FREE_DELIVERY_THRESHOLD - totals.subtotal)} more for free standard delivery.</p>
      )}
      <p className="text-xs leading-relaxed text-muted-foreground">Delivery is an estimate. Your final total is confirmed securely when your order is placed.</p>
      {children}
    </div>
  )
}

export function CartView() {
  const { ready, lines, updateQuantity, removeItem } = useStore()

  if (!ready) return <div className="h-64 animate-pulse rounded-md bg-muted" aria-busy="true" aria-label="Loading your bag" />

  if (lines.length === 0)
    return (
      <EmptyState
        title="Your bag is empty"
        description="Browse our essentials for comfort, grooming and play."
        action={
          <Link href="/shop" className={linkButton.primary}>
            Continue shopping
          </Link>
        }
      />
    )

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-10 lg:grid-cols-[minmax(0,1fr)_380px]">
      <ul className="flex flex-col divide-y divide-border border-y border-border">
        {lines.map(({ product, variant, item, lineTotal }) => {
          const max = Math.min(MAX_QUANTITY_PER_LINE, variant.stock)
          return (
            <li key={`${item.productId}-${item.variantId}`} className="flex gap-4 py-6 md:gap-6">
              <Link href={`/products/${product.slug}`} className="relative size-24 shrink-0 overflow-hidden rounded-md bg-muted md:size-32">
                <Image src={product.images[0] || '/placeholder.svg'} alt={product.name} fill sizes="128px" className="object-cover" />
              </Link>
              <div className="flex min-w-0 flex-1 flex-col justify-between gap-3">
                <div className="flex justify-between gap-4">
                  <div>
                    <h3 className="font-serif text-xl">
                      <Link href={`/products/${product.slug}`} className="hover:text-primary">
                        {product.name}
                      </Link>
                    </h3>
                    {product.variants.length > 1 && (
                      <p className="text-sm text-muted-foreground">
                        {product.variantLabel}: {variant.label}
                      </p>
                    )}
                  </div>
                  <p className="text-sm font-medium">{formatPrice(lineTotal)}</p>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
                  <div className="flex h-10 items-center rounded-md border border-input">
                    <button type="button" aria-label={`Decrease quantity of ${product.name}`} disabled={item.quantity <= 1} onClick={() => updateQuantity(item.productId, item.variantId, item.quantity - 1)} className="inline-flex size-10 items-center justify-center disabled:opacity-40">
                      <Minus className="size-3.5" />
                    </button>
                    <span className="w-8 text-center text-sm" aria-label={`Quantity ${item.quantity}`}>
                      {item.quantity}
                    </span>
                    <button type="button" aria-label={`Increase quantity of ${product.name}`} disabled={item.quantity >= max} onClick={() => updateQuantity(item.productId, item.variantId, item.quantity + 1)} className="inline-flex size-10 items-center justify-center disabled:opacity-40">
                      <Plus className="size-3.5" />
                    </button>
                  </div>
                  <button type="button" onClick={() => removeItem(item.productId, item.variantId)} className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
                    <X className="size-4" aria-hidden /> Remove
                  </button>
                </div>
              </div>
            </li>
          )
        })}
      </ul>
      <div className="flex flex-col gap-4 lg:sticky lg:top-32 lg:h-fit">
        <OrderSummary>
          <Link href="/checkout" className={linkButton.primary}>
            Continue to checkout
          </Link>
          <Link href="/shop" className="text-center text-sm text-muted-foreground underline underline-offset-4 hover:text-foreground">
            Continue shopping
          </Link>
        </OrderSummary>
        <p className="text-xs leading-relaxed text-muted-foreground">Prices and stock are confirmed again when your order is placed.</p>
      </div>
    </div>
  )
}
