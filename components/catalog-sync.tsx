'use client'

import { setCatalog } from '@/services/catalog'
import type { Product, Puppy } from '@/types'

/** Gives browser components (bag, wishlist) the same catalogue as the server. */
export function CatalogSync({ data, children }: { data: { puppies: Puppy[]; products: Product[] } | null; children: React.ReactNode }) {
  if (data) setCatalog(data.puppies, data.products)
  return children
}
