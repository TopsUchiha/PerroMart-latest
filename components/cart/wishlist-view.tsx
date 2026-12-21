'use client'

import Link from 'next/link'
import { ProductCard } from '@/components/products/product-card'
import { EmptyState, linkButton } from '@/components/shared/page-parts'
import { useStore } from '@/hooks/use-store'
import { catalog } from '@/services/catalog'

export function WishlistView() {
  const { ready, wishlist } = useStore()
  if (!ready) return <div className="h-64 animate-pulse rounded-md bg-muted" aria-busy="true" aria-label="Loading wishlist" />
  const products = wishlist.map((id) => catalog.productById(id)).filter((p) => p !== undefined)
  if (products.length === 0)
    return (
      <EmptyState
        title="Your wishlist is empty"
        description="Tap the heart on any product to save it here for later."
        action={
          <Link href="/shop" className={linkButton.primary}>
            Browse the shop
          </Link>
        }
      />
    )
  return (
    <div className="grid grid-cols-2 gap-x-6 gap-y-12 lg:grid-cols-4">
      {products.map((p) => (
        <ProductCard key={p.id} product={p} categoryName={catalog.categoryById(p.categoryId)?.name} />
      ))}
    </div>
  )
}
