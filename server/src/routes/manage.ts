/** Customers, reviews, website content and settings, reports, notifications. */
import { Router } from 'express'
import { z } from 'zod'
import { pool, query, transaction } from '../db.js'
import { audit, can, HttpError, parse, requireAdmin } from '../http.js'
import { insert, update } from './catalog.js'

export const manageRoutes = Router()
const page = (input: unknown) => (parse(z.coerce.number().int().min(1).default(1), input) - 1) * 50

manageRoutes.get('/customers', requireAdmin, can('customers:view'), async (req, res) => {
  const search = parse(z.string().max(100).default(''), req.query.search)
  res.json(await query(
    `SELECT c.id, c.email, c.first_name, c.last_name, c.phone, c.status, c.created_at, count(o.id)::int AS orders
     FROM customers c LEFT JOIN orders o ON o.customer_id = c.id
     WHERE strpos(lower(c.email || ' ' || c.first_name || ' ' || c.last_name), lower($1)) > 0
     GROUP BY c.id ORDER BY c.created_at DESC LIMIT 50 OFFSET $2`, [search, page(req.query.page)]))
})
manageRoutes.get('/customers/:id', requireAdmin, can('customers:view'), async (req, res) => {
  const [customer] = await query('SELECT * FROM customers WHERE id = $1', [req.params.id])
  if (!customer) throw new HttpError(404, 'Customer not found')
  res.json({ ...customer, orders: await query('SELECT id, reference, status, total_cents, created_at FROM orders WHERE customer_id = $1 ORDER BY created_at DESC', [req.params.id]) })
})
manageRoutes.patch('/customers/:id', requireAdmin, can('customers:manage'), async (req, res) => {
  const d = parse(z.strictObject({ status: z.enum(['active', 'suspended']).optional(), notes: z.string().max(4000).optional() }), req.body)
  await update(pool, 'customers', String(req.params.id), d)
  await audit(res.locals.admin, 'customer.updated', String(req.params.id), { status: d.status })
  res.json({ ok: true })
})

// Reviews are entered from real customer feedback and stay hidden until published.
const review = z.object({ productId: z.string().max(64), customerName: z.string().trim().min(2).max(80), rating: z.number().int().min(1).max(5), title: z.string().trim().min(2).max(120), body: z.string().trim().min(5).max(2000) })
manageRoutes.get('/reviews', requireAdmin, can('reviews:manage'), async (req, res) => {
  res.json(await query('SELECT r.*, p.name AS product FROM reviews r JOIN products p ON p.id = r.product_id ORDER BY r.created_at DESC LIMIT 50 OFFSET $1', [page(req.query.page)]))
})
manageRoutes.post('/reviews', requireAdmin, can('reviews:manage'), async (req, res) => {
  const id = await transaction(async (db) => {
    const newId = await insert(db, 'reviews', parse(review, req.body))
    await audit(res.locals.admin, 'review.created', newId, {}, db)
    return newId
  })
  res.status(201).json({ id })
})
manageRoutes.patch('/reviews/:id', requireAdmin, can('reviews:manage'), async (req, res) => {
  const { status } = parse(z.object({ status: z.enum(['pending', 'published', 'hidden']) }), req.body)
  const [row] = await query('UPDATE reviews SET status = $2 WHERE id = $1 RETURNING id', [req.params.id, status])
  if (!row) throw new HttpError(404, 'Review not found')
  await audit(res.locals.admin, 'review.moderated', row.id, { status })
  res.json({ ok: true })
})

/**
 * Website content as named entries: "hero", "faq", "policy:returns", "article:<slug>", "testimonial:<name>",
 * "social", "store". Edits are saved as a draft and go live only when published.
 */
const key = z.string().regex(/^[a-z0-9]+(?:[-:][a-z0-9]+)*$/).max(100)
const permissionFor = (req: { params: Record<string, any> }): 'settings:manage' | 'content:manage' => (['social', 'store', 'shipping', 'seo'].includes(String(req.params.key)) ? 'settings:manage' : 'content:manage')
const contentGuard = [requireAdmin, (req: any, res: any, next: any) => can(permissionFor(req))(req, res, next)]

manageRoutes.get('/content', requireAdmin, can('content:manage'), async (_req, res) => {
  res.json(await query('SELECT * FROM content ORDER BY key'))
})
manageRoutes.put('/content/:key', ...contentGuard, async (req, res) => {
  const k = parse(key, req.params.key)
  const { draft } = parse(z.object({ draft: z.record(z.string(), z.unknown()) }), req.body)
  if (k === 'social') parse(z.record(z.string(), z.union([z.literal(''), z.url({ protocol: /^https$/ })])), draft)
  await query('INSERT INTO content (key, draft) VALUES ($1,$2) ON CONFLICT (key) DO UPDATE SET draft = $2, updated_at = now()', [k, draft])
  await audit(res.locals.admin, 'content.saved', k)
  res.json({ ok: true })
})
manageRoutes.post('/content/:key/publish', ...contentGuard, async (req, res) => {
  const [row] = await query('UPDATE content SET published = draft, updated_at = now() WHERE key = $1 AND draft IS NOT NULL RETURNING key', [req.params.key])
  if (!row) throw new HttpError(404, 'Nothing to publish')
  await audit(res.locals.admin, 'content.published', row.key)
  res.json({ ok: true })
})
manageRoutes.delete('/content/:key', ...contentGuard, async (req, res) => {
  const [row] = await query('DELETE FROM content WHERE key = $1 RETURNING key', [req.params.key])
  if (!row) throw new HttpError(404, 'Not found')
  await audit(res.locals.admin, 'content.deleted', row.key)
  res.json({ ok: true })
})

/** Sales count only payments confirmed as paid, so they stay at zero until a payment provider is connected. */
manageRoutes.get('/reports/summary', requireAdmin, can('reports:view'), async (req, res) => {
  const range = parse(z.object({ from: z.iso.date().default('2000-01-01'), to: z.iso.date().default('2999-12-31') }), req.query)
  const values = [range.from, range.to]
  const between = "created_at >= $1::date AND created_at < $2::date + 1"
  const [[orders], [sales], byMonth, top, [counts]] = await Promise.all([
    query(`SELECT count(*)::int AS orders FROM orders WHERE ${between}`, values),
    query(`SELECT COALESCE(sum(total_cents),0)::int AS cents FROM orders WHERE ${between} AND id IN (SELECT order_id FROM payments WHERE status = 'paid')`, values),
    query(`SELECT to_char(created_at,'YYYY-MM') AS month, sum(total_cents)::int AS cents FROM orders WHERE ${between} AND id IN (SELECT order_id FROM payments WHERE status = 'paid') GROUP BY 1 ORDER BY 1`, values),
    query(`SELECT name, sum(quantity)::int AS quantity FROM order_items WHERE order_id IN (SELECT id FROM orders WHERE ${between} AND status <> 'cancelled') GROUP BY name ORDER BY 2 DESC LIMIT 10`, values),
    query(`SELECT (SELECT count(*)::int FROM enquiries WHERE status = 'new') AS "newEnquiries",
      (SELECT count(*)::int FROM puppies WHERE status = 'available' AND archived_at IS NULL) AS "availablePuppies",
      (SELECT count(*)::int FROM product_variants WHERE stock <= low_stock_at) AS "lowStock",
      (SELECT count(*)::int FROM customers) AS customers`),
  ])
  res.json({ orders: orders.orders, paidSalesCents: sales.cents, salesByMonth: byMonth, topProducts: top, ...counts })
})

// Each person only sees notifications their role is allowed to open.
const notificationTypes = (permissions: string[]) => [
  ...(permissions.includes('orders:view') ? ['order'] : []),
  ...(permissions.includes('enquiries:view') ? ['enquiry', 'contact'] : []),
]
manageRoutes.get('/notifications', requireAdmin, async (_req, res) => {
  res.json(await query('SELECT * FROM notifications WHERE type = ANY($1) ORDER BY id DESC LIMIT 50', [notificationTypes(res.locals.admin.permissions)]))
})
manageRoutes.post('/notifications/read', requireAdmin, async (_req, res) => {
  await query('UPDATE notifications SET read_at = now() WHERE read_at IS NULL AND type = ANY($1)', [notificationTypes(res.locals.admin.permissions)])
  res.json({ ok: true })
})

manageRoutes.get('/contact-messages', requireAdmin, can('enquiries:view'), async (req, res) => {
  res.json(await query('SELECT * FROM contact_messages ORDER BY created_at DESC LIMIT 50 OFFSET $1', [page(req.query.page)]))
})
manageRoutes.get('/subscribers', requireAdmin, can('customers:view'), async (req, res) => {
  res.json(await query('SELECT * FROM newsletter_subscribers ORDER BY created_at DESC LIMIT 50 OFFSET $1', [page(req.query.page)]))
})
