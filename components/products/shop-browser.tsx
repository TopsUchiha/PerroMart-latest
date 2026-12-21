'use client'

import { useMemo, useState } from 'react'
import { controlClass } from '@/components/forms/field'
import { EmptyState } from '@/components/shared/page-parts'
import { cn } from '@/lib/utils'
import { averageRating, priceRange, totalStock } from '@/services/catalog'
import type { Breed, Product, ProductCategory } from '@/types'
import { ProductCard } from './product-card'

type Sort = 'featured' | 'price-asc' | 'price-desc' | 'newest' | 'rating'

export function ShopBrowser({ products, categories, breeds, initialCategory }: { products: Product[]; categories: ProductCategory[]; breeds: Breed[]; initialCategory?: string }) {
  const [category, setCategory] = useState(categories.some((c) => c.slug === initialCategory) ? initialCategory! : 'all')
  const [breed, setBreed] = useState('all')
  const [inStock, setInStock] = useState(false)
  const [sort, setSort] = useState<Sort>('featured')

  const catMap = useMemo(() => new Map(categories.map((c) => [c.id, c])), [categories])
  const results = useMemo(() => {
    const list = products
      .filter((p) => category === 'all' || catMap.get(p.categoryId)?.slug === category)
      .filter((p) => breed === 'all' || p.suitableBreedIds.includes(breed))
      .filter((p) => !inStock || totalStock(p) > 0)
    const sorted = [...list]
    if (sort === 'price-asc') sorted.sort((a, b) => priceRange(a).min - priceRange(b).min)
    if (sort === 'price-desc') sorted.sort((a, b) => priceRange(b).min - priceRange(a).min)
    if (sort === 'newest') sorted.sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    if (sort === 'rating') sorted.sort((a, b) => (averageRating(b) ?? 0) - (averageRating(a) ?? 0))
    if (sort === 'featured') sorted.sort((a, b) => Number(b.featured) - Number(a.featured))
    return sorted
  }, [products, category, breed, inStock, sort, catMap])

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-10 lg:grid-cols-[220px_minmax(0,1fr)] lg:gap-14">
      <aside aria-label="Filters" className="flex flex-col gap-8">
        <nav aria-label="Categories" className="flex flex-col gap-3">
          <h2 className="text-xs uppercase tracking-[0.2em] text-muted-foreground">Category</h2>
          <ul className="flex gap-2 overflow-x-auto pb-1 lg:flex-col lg:gap-1 lg:overflow-visible">
            {[{ slug: 'all', name: 'All products' }, ...categories].map((c) => (
              <li key={c.slug} className="shrink-0">
                <button
                  type="button"
                  aria-pressed={category === c.slug}
                  onClick={() => setCategory(c.slug)}
                  className={cn(
                    'rounded-full border px-4 py-2 text-left text-sm transition-colors lg:w-full lg:rounded-md lg:border-0 lg:px-3',
                    category === c.slug ? 'border-foreground bg-foreground text-background lg:bg-muted lg:text-foreground lg:font-medium' : 'border-border hover:bg-muted',
                  )}
                >
                  {c.name}
                </button>
              </li>
            ))}
          </ul>
        </nav>
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-1">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="breed-filter" className="text-xs uppercase tracking-[0.2em] text-muted-foreground">
              Suitable for
            </label>
            <select id="breed-filter" value={breed} onChange={(e) => setBreed(e.target.value)} className={cn(controlClass, 'h-10')}>
              <option value="all">All breeds</option>
              {breeds.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name}
                </option>
              ))}
            </select>
          </div>
          <label className="flex items-center gap-2 self-end pb-2 text-sm">
            <input type="checkbox" checked={inStock} onChange={(e) => setInStock(e.target.checked)} className="size-4 accent-primary" />
            In stock only
          </label>
        </div>
      </aside>
      <div className="flex flex-col gap-8">
        <div className="flex items-center justify-between gap-4">
          <p className="text-sm text-muted-foreground" aria-live="polite">
            {results.length} {results.length === 1 ? 'product' : 'products'}
          </p>
          <div className="flex items-center gap-2">
            <label htmlFor="sort" className="text-sm text-muted-foreground">
              Sort
            </label>
            <select id="sort" value={sort} onChange={(e) => setSort(e.target.value as Sort)} className={cn(controlClass, 'h-10 w-auto')}>
              <option value="featured">Featured</option>
              <option value="newest">Newest</option>
              <option value="price-asc">Price: low to high</option>
              <option value="price-desc">Price: high to low</option>
              <option value="rating">Top rated</option>
            </select>
          </div>
        </div>
        {results.length === 0 ? (
          <EmptyState title="Nothing here yet" description="No products match these filters. Try another category or clear your filters." />
        ) : (
          <div className="grid grid-cols-2 gap-x-6 gap-y-12 xl:grid-cols-3">
            {results.map((p) => (
              <ProductCard key={p.id} product={p} categoryName={catMap.get(p.categoryId)?.name} />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
