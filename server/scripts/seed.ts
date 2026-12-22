/** Loads the website's current catalogue. Safe to run again: existing rows are never overwritten. */
import { readdir, stat } from 'node:fs/promises'
import { breeds } from '../../data/breeds.ts'
import { categories } from '../../data/categories.ts'
import { products } from '../../data/products.ts'
import { puppies } from '../../data/puppies.ts'
import { pool, transaction } from '../src/db.ts'

const json = JSON.stringify
const cents = (n: number) => Math.round(n * 100)

await transaction(async (db) => {
  const insert = (table: string, row: Record<string, unknown>) => {
    const columns = Object.keys(row)
    return db.query(`INSERT INTO ${table} (${columns.join(',')}) VALUES (${columns.map((_, i) => `$${i + 1}`).join(',')}) ON CONFLICT DO NOTHING`, Object.values(row))
  }
  const folder = new URL('../../public/images/', import.meta.url)
  for (const file of await readdir(folder))
    await insert('media', { url: `/images/${file}`, folder: 'website', alt: '', bytes: (await stat(new URL(file, folder))).size, mime_type: file.endsWith('.png') ? 'image/png' : 'image/jpeg' })
  for (const b of breeds)
    await insert('breeds', { id: b.id, slug: b.slug, name: b.name, tagline: b.tagline, summary: b.summary, description: json(b.description), image: b.image, gallery: json(b.gallery), characteristics: json(b.characteristics), size: json(b.size), coat: b.coat, grooming: json(b.grooming), featured: b.featured, sort_order: b.sortOrder })
  for (const p of puppies)
    await insert('puppies', { id: p.id, slug: p.slug, name: p.name, breed_id: p.breedId, gender: p.gender, date_of_birth: p.dateOfBirth, price_cents: p.price === null ? null : cents(p.price), status: p.status, images: json(p.images), colour: p.colour, summary: p.summary, description: json(p.description), parents: json(p.parents), verified_health_info: json(p.verifiedHealthInfo), collection: p.collection, published: true })
  for (const c of categories)
    await insert('categories', { id: c.id, slug: c.slug, name: c.name, description: c.description, image: c.image, sort_order: c.sortOrder })
  for (const p of products) {
    await insert('products', { id: p.id, slug: p.slug, name: p.name, category_id: p.categoryId, summary: p.summary, description: json(p.description), images: json(p.images), variant_label: p.variantLabel, specifications: json(p.specifications), suitable_breed_ids: json(p.suitableBreedIds), featured: p.featured, status: 'published', created_at: p.createdAt })
    for (const [position, v] of p.variants.entries())
      await insert('product_variants', { id: v.id, product_id: p.id, label: v.label, price_cents: cents(v.price), compare_at_cents: v.compareAtPrice === undefined ? null : cents(v.compareAtPrice), stock: v.stock, sku: v.sku, position })
  }
})
console.log(`Catalogue loaded: ${breeds.length} breeds, ${puppies.length} puppies, ${products.length} products.`)
await pool.end()
