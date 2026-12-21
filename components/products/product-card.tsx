'use client'

import Image from 'next/image'
import Link from 'next/link'
import { Heart, Plus } from 'lucide-react'
import { toast } from 'sonner'
import { useStore } from '@/hooks/use-store'
import { formatPrice } from '@/lib/format'
import { cn } from '@/lib/utils'
import { averageRating, defaultVariant, priceRange, totalStock } from '@/services/catalog'
import type { Product } from '@/types'

export function ProductCard({ product, categoryName }: { product: Product; categoryName?: string }) {
  const { addItem, toggleWishlist, isWishlisted } = useStore()
  const { min, max } = priceRange(product)
  const stock = totalStock(product)
  const variant = defaultVariant(product)
  const rating = averageRating(product)
  const saved = isWishlisted(product.id)
  const onSale = product.variants.some((v) => v.compareAtPrice && v.compareAtPrice > v.price)
  const singleVariant = product.variants.length === 1

  return (
    <article className="group flex flex-col gap-4">
      <div className="relative aspect-[4/5] overflow-hidden rounded-md bg-muted">
        <Link href={`/products/${product.slug}`} aria-label={product.name} className="block size-full">
          <Image
            src={product.images[0] || '/placeholder.svg'}
            alt=""
            fill
            sizes="(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw"
            className="object-cover transition-transform duration-700 group-hover:scale-[1.03]"
          />
        </Link>
        <div className="pointer-events-none absolute left-3 top-3 flex flex-col gap-1.5">
          {stock === 0 && <span className="rounded-sm bg-foreground px-2 py-1 text-[0.65rem] uppercase tracking-wider text-background">Out of stock</span>}
          {onSale && stock > 0 && <span className="rounded-sm bg-primary px-2 py-1 text-[0.65rem] uppercase tracking-wider text-primary-foreground">Reduced</span>}
        </div>
        <button
          type="button"
          onClick={() => {
            const added = !saved
            toggleWishlist(product.id)
            toast(added ? 'Saved to your wishlist' : 'Removed from your wishlist')
          }}
          aria-pressed={saved}
          aria-label={saved ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
          className="absolute right-3 top-3 inline-flex size-9 items-center justify-center rounded-full bg-background/90 text-foreground transition-colors hover:bg-background"
        >
          <Heart className={cn('size-4', saved && 'fill-primary text-primary')} />
        </button>
        {stock > 0 && singleVariant && (
          <button
            type="button"
            onClick={() => {
              if (addItem(product.id, variant.id)) toast.success(`${product.name} added to your bag`)
            }}
            className="absolute inset-x-3 bottom-3 inline-flex h-10 translate-y-2 items-center justify-center gap-2 rounded-md bg-background/95 text-sm font-medium opacity-0 transition-all focus-visible:translate-y-0 focus-visible:opacity-100 group-hover:translate-y-0 group-hover:opacity-100"
          >
            <Plus className="size-4" aria-hidden />
            Add to bag
          </button>
        )}
      </div>
      <div className="flex flex-col gap-1">
        {categoryName && <p className="text-xs uppercase tracking-[0.15em] text-muted-foreground">{categoryName}</p>}
        <h3 className="font-serif text-xl leading-snug">
          <Link href={`/products/${product.slug}`} className="hover:text-primary">
            {product.name}
          </Link>
        </h3>
        <p className="text-sm text-foreground">
          {min === max ? formatPrice(min) : `${formatPrice(min)} – ${formatPrice(max)}`}
        </p>
        {rating !== null && <p className="text-xs text-muted-foreground">{rating.toFixed(1)} out of 5 · {product.reviews.length} reviews</p>}
      </div>
    </article>
  )
}
