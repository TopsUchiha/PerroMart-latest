import { Router } from 'express'
import type pg from 'pg'
import { z } from 'zod'
import { pool, query, transaction } from '../db.js'
import { audit, can, HttpError, parse, requireAdmin, type AdminIdentity } from '../http.js'
import type { Permission } from '../permissions.js'

const text = (max = 200) => z.string().trim().max(max)
const slug = z.string().trim().max(80).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Use lowercase letters, numbers and hyphens')
const paragraphs = z.array(text(4000)).max(40)
const strings = z.array(text(500)).max(60)
const pairs = z.array(z.object({ label: text(80), value: text(300) })).max(40)
const cents = z.number().int().min(0).max(10_000_000)

const breed = z.object({
  slug, name: text(80).min(2), tagline: text(120), summary: text(300), description: paragraphs, image: text(400), gallery: strings,
  characteristics: pairs, size: z.object({ height: text(60), weight: text(60), category: text(60) }).partial(), coat: text(500),
  grooming: strings, featured: z.boolean(), sortOrder: z.number().int(),
})
const puppy = z.object({
  slug, name: text(80).min(2), breedId: text(64).min(1), gender: z.enum(['male', 'female']), dateOfBirth: z.iso.date(),
  priceCents: cents.nullable(), status: z.enum(['available', 'reserved', 'sold']), images: strings, colour: text(60), summary: text(240),
  description: paragraphs, parents: z.array(z.record(z.string(), z.unknown())).max(4), verifiedHealthInfo: z.array(z.unknown()).max(30),
  collection: text(200), published: z.boolean(), featured: z.boolean(),
})
const category = z.object({ slug, name: text(80).min(2), description: text(500), image: text(400), sortOrder: z.number().int() })
const product = z.object({
  slug, name: text(120).min(2), categoryId: text(64).min(1), summary: text(240), description: paragraphs, images: strings,
  variantLabel: text(40), specifications: pairs, suitableBreedIds: strings, featured: z.boolean(), status: z.enum(['draft', 'published', 'archived']),
})
export const variant = z.object({
  label: text(60).min(1), priceCents: cents, compareAtCents: cents.nullable().optional(), stock: z.number().int().min(0).max(100_000),
  lowStockAt: z.number().int().min(0).optional(), sku: text(40).min(2),
})

const snake = (key: string) => key.replace(/[A-Z]/g, (c) => `_${c.toLowerCase()}`)
/** Column names come from the schemas above, never from the request. Lists and objects are stored as JSON. */
function columns(data: Record<string, unknown>) {
  const entries = Object.entries(data).filter(([, v]) => v !== undefined)
  return { names: entries.map(([k]) => snake(k)), values: entries.map(([, v]) => (v !== null && typeof v === 'object' ? JSON.stringify(v) : v)) }
}
export async function insert(db: pg.Pool | pg.PoolClient, table: string, data: Record<string, unknown>) {
  const { names, values } = columns(data)
  const { rows } = await db.query(`INSERT INTO ${table} (${names.join(',')}) VALUES (${names.map((_, i) => `$${i + 1}`).join(',')}) RETURNING id`, values)
  return rows[0].id as string
}
export async function update(db: pg.Pool | pg.PoolClient, table: string, id: string, data: Record<string, unknown>) {
  const { names, values } = columns(data)
  if (!names.length) throw new HttpError(422, 'Nothing to change')
  const result = await db.query(`UPDATE ${table} SET ${names.map((n, i) => `${n} = $${i + 2}`).join(',')} WHERE id = $1`, [id, ...values])
  if (!result.rowCount) throw new HttpError(404, 'Not found')
}

/** Validates only the fields that were actually sent. */
export function changes(schema: z.ZodObject, body: unknown) {
  const data = parse(schema.partial().strict(), body) as Record<string, unknown>
  return Object.fromEntries(Object.entries(data).filter(([k]) => Object.hasOwn(body as object, k)))
}

export const catalogRoutes = Router()

function resource(path: string, table: string, schema: z.ZodObject, permission: Permission, order: string, required: string[], archive?: string) {
  const guard = [requireAdmin, can(permission)]
  const actor = (res: { locals: Record<string, any> }) => res.locals.admin as AdminIdentity

  catalogRoutes.get(`/${path}`, ...guard, async (_req, res) => {
    res.json(await query(`SELECT * FROM ${table} ORDER BY ${order}`))
  })
  catalogRoutes.post(`/${path}`, ...guard, async (req, res) => {
    const data = changes(schema, req.body)
    const missing = required.filter((key) => data[key] === undefined)
    if (missing.length) throw new HttpError(422, `Missing: ${missing.join(', ')}`)
    const id = await transaction(async (db) => {
      const newId = await insert(db, table, data)
      await audit(actor(res), `${table}.created`, newId, {}, db)
      return newId
    })
    res.status(201).json({ id })
  })
  catalogRoutes.patch(`/${path}/:id`, ...guard, async (req, res) => {
    const data = changes(schema, req.body)
    const id = String(req.params.id)
    await transaction(async (db) => {
      await update(db, table, id, data)
      await audit(actor(res), `${table}.updated`, id, { fields: Object.keys(data) }, db)
    })
    res.json({ ok: true })
  })
  // Records are archived where history matters; otherwise removed only if nothing depends on them.
  catalogRoutes.delete(`/${path}/:id`, ...guard, async (req, res) => {
    const id = String(req.params.id)
    await transaction(async (db) => {
      const sql = archive ? `UPDATE ${table} SET ${archive} WHERE id = $1` : `DELETE FROM ${table} WHERE id = $1`
      if (!(await db.query(sql, [id])).rowCount) throw new HttpError(404, 'Not found')
      await audit(actor(res), `${table}.${archive ? 'archived' : 'deleted'}`, id, {}, db)
    })
    res.json({ ok: true })
  })
}

resource('breeds', 'breeds', breed, 'breeds:manage', 'sort_order, name', ['slug', 'name'], 'archived_at = now()')
resource('puppies', 'puppies', puppy, 'puppies:manage', 'created_at DESC', ['slug', 'name', 'breedId', 'gender', 'dateOfBirth'], 'archived_at = now(), published = false')
resource('categories', 'categories', category, 'products:manage', 'sort_order, name', ['slug', 'name'])

// A product is created together with its first options (size, colour and so on).
catalogRoutes.post('/products', requireAdmin, can('products:manage'), async (req, res) => {
  const { variants, ...rest } = parse(z.looseObject({ variants: z.array(variant).min(1).max(30) }), req.body)
  const data = changes(product, rest)
  for (const key of ['slug', 'name', 'categoryId']) if (data[key] === undefined) throw new HttpError(422, `Missing: ${key}`)
  const id = await transaction(async (db) => {
    const productId = await insert(db, 'products', data)
    for (const [position, v] of variants.entries()) await insert(db, 'product_variants', { ...v, productId, position })
    await audit(res.locals.admin, 'products.created', productId, {}, db)
    return productId
  })
  res.status(201).json({ id })
})
resource('products', 'products', product, 'products:manage', 'created_at DESC', ['slug', 'name', 'categoryId'], "status = 'archived'")

const stockGuard = [requireAdmin, can('products:manage')]

catalogRoutes.get('/inventory', ...stockGuard, async (req, res) => {
  res.json(await query(
    `SELECT v.*, p.name AS product, v.stock <= v.low_stock_at AS low FROM product_variants v JOIN products p ON p.id = v.product_id
     WHERE p.status <> 'archived' ${req.query.low === 'true' ? 'AND v.stock <= v.low_stock_at' : ''} ORDER BY p.name, v.position`))
})
catalogRoutes.post('/products/:id/variants', ...stockGuard, async (req, res) => {
  const data = parse(variant, req.body)
  const id = await insert(pool, 'product_variants', { ...data, productId: String(req.params.id) })
  // A new size goes after the existing ones, not in front of them.
  await query('UPDATE product_variants SET position = (SELECT coalesce(max(position), 0) + 1 FROM product_variants WHERE product_id = $1 AND id <> $2) WHERE id = $2', [String(req.params.id), id])
  await audit(res.locals.admin, 'variant.created', id)
  res.status(201).json({ id })
})
// Stock is changed only through the adjustment below, so every movement has a reason.
catalogRoutes.patch('/variants/:id', ...stockGuard, async (req, res) => {
  const data = changes(variant.omit({ stock: true }), req.body)
  await update(pool, 'product_variants', String(req.params.id), data)
  await audit(res.locals.admin, 'variant.updated', String(req.params.id), { fields: Object.keys(data) })
  res.json({ ok: true })
})
// A size can be removed as long as the product keeps at least one. Past orders keep their own copy.
catalogRoutes.delete('/variants/:id', ...stockGuard, async (req, res) => {
  const id = String(req.params.id)
  const { rowCount } = await pool.query('DELETE FROM product_variants v WHERE v.id = $1 AND (SELECT count(*) FROM product_variants o WHERE o.product_id = v.product_id) > 1', [id])
  if (!rowCount) throw new HttpError(409, 'A product needs at least one size')
  await audit(res.locals.admin, 'variant.deleted', id)
  res.json({ ok: true })
})
catalogRoutes.post('/variants/:id/stock', ...stockGuard, async (req, res) => {
  const d = parse(z.object({ change: z.number().int().min(-100_000).max(100_000), reason: text().min(3) }), req.body)
  const id = String(req.params.id)
  const stock = await transaction(async (db) => {
    const { rows } = await db.query('UPDATE product_variants SET stock = stock + $2 WHERE id = $1 AND stock + $2 >= 0 RETURNING stock', [id, d.change])
    if (!rows[0]) throw new HttpError(422, 'Unknown item, or stock would go below zero')
    await db.query('INSERT INTO stock_movements (variant_id, change, reason, admin_id) VALUES ($1,$2,$3,$4)', [id, d.change, d.reason, res.locals.admin.id])
    await audit(res.locals.admin, 'stock.adjusted', id, d, db)
    return rows[0].stock
  })
  res.json({ stock })
})

/** What shoppers may see: published, unarchived items and published reviews only. */
export const storefrontRoutes = Router()
storefrontRoutes.get('/catalog', async (_req, res) => {
  const [breeds, puppies, categories, products, variants, reviews, content, testimonials, articles] = await Promise.all([
    query('SELECT * FROM breeds WHERE archived_at IS NULL ORDER BY sort_order'),
    query('SELECT * FROM puppies WHERE published AND archived_at IS NULL ORDER BY created_at DESC'),
    query('SELECT * FROM categories ORDER BY sort_order'),
    query("SELECT * FROM products WHERE status = 'published' ORDER BY created_at DESC"),
    query('SELECT id, product_id, label, price_cents, compare_at_cents, stock, sku, position FROM product_variants ORDER BY position'),
    query("SELECT product_id, customer_name, rating, title, body, verified_purchase, created_at FROM reviews WHERE status = 'published'"),
    query("SELECT key, published FROM content WHERE published IS NOT NULL AND key NOT LIKE 'testimonial:%' AND key NOT LIKE 'article:%'"),
    query("SELECT key, published FROM content WHERE published IS NOT NULL AND key LIKE 'testimonial:%'"),
    query("SELECT key, published FROM content WHERE published IS NOT NULL AND key LIKE 'article:%'"),
  ])
  res.json({
    breeds, puppies, categories,
    products: products.map((p) => ({ ...p, variants: variants.filter((v) => v.product_id === p.id), reviews: reviews.filter((r) => r.product_id === p.id) })),
    content: Object.fromEntries(content.map((c) => [c.key, c.published])),
    testimonials: testimonials.map((t) => t.published),
    articles: articles.map((a) => a.published),
  })
})
