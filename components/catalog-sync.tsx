'use client'

import { setCatalog } from '@/services/catalog'
import type { Breed, Product, ProductCategory, Puppy } from '@/types'

/** Gives browser components (bag, wishlist) the same catalogue as the server. */
export function CatalogSync({ data, children }: { data: { puppies: Puppy[]; products: Product[]; breeds: Breed[]; categories: ProductCategory[] } | null; children: React.ReactNode }) {
  if (data) setCatalog(data.puppies, data.products, data.breeds, data.categories)
  return children
}
