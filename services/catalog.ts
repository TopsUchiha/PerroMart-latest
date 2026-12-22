/**
 * Catalogue data access boundary. Today it reads local demonstration data;
 * swap the implementations for calls to the backend API without changing callers.
 */
import { breeds } from '@/data/breeds'
import { categories } from '@/data/categories'
import { products } from '@/data/products'
import { puppies } from '@/data/puppies'
import { articles, testimonials } from '@/data/content'
import type { Product, ProductVariant } from '@/types'

const byOrder = <T extends { sortOrder: number }>(a: T, b: T) => a.sortOrder - b.sortOrder

export const catalog = {
  breeds: () => [...breeds].sort(byOrder),
  featuredBreeds: () => breeds.filter((b) => b.featured).sort(byOrder),
  breedBySlug: (slug: string) => breeds.find((b) => b.slug === slug),
  breedById: (id: string) => breeds.find((b) => b.id === id),

  puppies: () => puppies,
  availablePuppies: () => puppies.filter((p) => p.status === 'available'),
  puppyBySlug: (slug: string) => puppies.find((p) => p.slug === slug),
  puppiesByBreed: (breedId: string) => puppies.filter((p) => p.breedId === breedId),

  categories: () => [...categories].sort(byOrder),
  categoryById: (id: string) => categories.find((c) => c.id === id),
  categoryBySlug: (slug: string) => categories.find((c) => c.slug === slug),

  products: () => products,
  featuredProducts: () => products.filter((p) => p.featured),
  productBySlug: (slug: string) => products.find((p) => p.slug === slug),
  productById: (id: string) => products.find((p) => p.id === id),
  productsByBreed: (breedId: string) => products.filter((p) => p.suitableBreedIds.includes(breedId)),
  relatedProducts: (product: Product, limit = 4) =>
    products
      .filter((p) => p.id !== product.id)
      .sort((a, b) => Number(b.categoryId === product.categoryId) - Number(a.categoryId === product.categoryId))
      .slice(0, limit),

  articles: () => articles,
  articleBySlug: (slug: string) => articles.find((a) => a.slug === slug),
  testimonials: () => testimonials,
}

export function priceRange(product: Product) {
  const prices = product.variants.map((v) => v.price)
  return { min: Math.min(...prices), max: Math.max(...prices) }
}

export function totalStock(product: Product) {
  return product.variants.reduce((s, v) => s + v.stock, 0)
}

export function defaultVariant(product: Product): ProductVariant {
  return product.variants.find((v) => v.stock > 0) ?? product.variants[0]
}

export function averageRating(product: Product) {
  if (product.reviews.length === 0) return null
  return product.reviews.reduce((s, r) => s + r.rating, 0) / product.reviews.length
}

export function setCatalog(livePuppies: typeof puppies, liveProducts: typeof products, liveBreeds: typeof breeds, liveCategories: typeof categories) {
  breeds.splice(0, breeds.length, ...liveBreeds)
  categories.splice(0, categories.length, ...liveCategories)
  puppies.splice(0, puppies.length, ...livePuppies)
  products.splice(0, products.length, ...liveProducts)
}
