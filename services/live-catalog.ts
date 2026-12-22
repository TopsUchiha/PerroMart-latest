import 'server-only'
import { cache } from 'react'
import { siteConfig } from '@/data/site'
import { setCatalog } from '@/services/catalog'
import type { Breed, Product, ProductCategory, Puppy } from '@/types'

const base = process.env.BACKEND_API_URL
/** Uploaded pictures live on the backend; the original ones are in the website's /public. */
export const imageUrl = (src: string) => (src.startsWith('/files/') && base ? new URL(src, base).href : src)
const day = (value: string) => value.slice(0, 10)

/** Fills the catalogue from the database. Call at the top of any server code that reads it. */
export const loadCatalog = cache(async () => {
  if (!base) return null
  try {
    const res = await fetch(new URL('/catalog', base), { headers: { Authorization: `Bearer ${process.env.BACKEND_SERVICE_TOKEN}` }, cache: 'no-store', signal: AbortSignal.timeout(10_000) })
    if (!res.ok) throw new Error(String(res.status))
    const data = await res.json()
    const puppies: Puppy[] = data.puppies.map((p: any) => ({ id: p.id, slug: p.slug, name: p.name, breedId: p.breed_id, gender: p.gender, dateOfBirth: day(p.date_of_birth), price: p.price_cents === null ? null : p.price_cents / 100, status: p.status, images: p.images.map(imageUrl), colour: p.colour, summary: p.summary, description: p.description, parents: p.parents, verifiedHealthInfo: p.verified_health_info, collection: p.collection, isDemo: false }))
    const products: Product[] = data.products.filter((p: any) => p.variants.length).map((p: any) => ({ id: p.id, slug: p.slug, name: p.name, categoryId: p.category_id, summary: p.summary, description: p.description, images: p.images.map(imageUrl), variantLabel: p.variant_label, specifications: p.specifications, suitableBreedIds: p.suitable_breed_ids, featured: p.featured, createdAt: day(p.created_at), variants: p.variants.map((v: any) => ({ id: v.id, label: v.label, price: v.price_cents / 100, compareAtPrice: v.compare_at_cents === null ? undefined : v.compare_at_cents / 100, stock: v.stock, sku: v.sku })), reviews: p.reviews.map((r: any, i: number) => ({ id: `${p.id}-${i}`, productId: p.id, customerName: r.customer_name, rating: r.rating, title: r.title, body: r.body, createdAt: day(r.created_at), verifiedPurchase: r.verified_purchase })) }))
    const breeds: Breed[] = data.breeds.map((b: any) => ({ id: b.id, slug: b.slug, name: b.name, tagline: b.tagline, summary: b.summary, description: b.description, image: imageUrl(b.image), gallery: b.gallery.map(imageUrl), characteristics: b.characteristics, size: { height: '', weight: '', category: '', ...b.size }, coat: b.coat, grooming: b.grooming, featured: b.featured, sortOrder: b.sort_order }))
    const categories: ProductCategory[] = data.categories.map((c: any) => ({ id: c.id, slug: c.slug, name: c.name, description: c.description, image: imageUrl(c.image), sortOrder: c.sort_order }))
    const store = data.content?.store
    if (store) {
      for (const key of ['email', 'phone', 'address'] as const) if (store[key]) siteConfig.contact[key] = store[key]
      for (const s of siteConfig.social) s.url = store[s.label.toLowerCase()] ?? s.url
    }
    setCatalog(puppies, products, breeds, categories)
    return { puppies, products, breeds, categories }
  } catch (error) {
    console.error('Catalogue could not be loaded:', (error as Error).message)
    return null
  }
})
