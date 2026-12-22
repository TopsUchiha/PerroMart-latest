import { Router } from 'express'
import { z } from 'zod'
import { query, transaction } from '../db.js'
import { notifyStore, sendEmail } from '../email.js'
import { audit, can, HttpError, parse, requireAdmin } from '../http.js'

// Mirrors the website's delivery prices (data/site.ts). Change both together.
const delivery = { standard: 495, express: 895, collect: 0 }
const FREE_STANDARD_FROM = 5000

const name = z.string().trim().min(2).max(80)
const checkout = z.object({
  firstName: name,
  lastName: name,
  email: z.string().trim().toLowerCase().email().max(254),
  phone: z.string().trim().regex(/^[+()\d\s-]{7,20}$/),
  address: z.object({
    line1: z.string().trim().min(3).max(120), line2: z.string().trim().max(120).optional(), city: z.string().trim().min(2).max(80),
    state: z.string().trim().toUpperCase().regex(/^[A-Z]{2}$/), postcode: z.string().trim().regex(/^\d{5}(-\d{4})?$/), country: z.literal('United States'),
  }),
  deliveryMethod: z.enum(['standard', 'express', 'collect']),
  paymentMethod: z.enum(['card', 'paypal']),
  items: z.array(z.object({ productId: z.string().max(64), variantId: z.string().max(64), quantity: z.number().int().min(1).max(10) })).min(1).max(50),
})

export const checkoutRoutes = Router()

/** Prices, stock and totals come from the database. Nothing here marks an order as paid. */
checkoutRoutes.post('/orders', async (req, res) => {
  const d = parse(checkout, req.body)
  const order = await transaction(async (db) => {
    const lines = []
    // A fixed order prevents two simultaneous checkouts from blocking each other.
    for (const item of [...d.items].sort((a, b) => a.variantId.localeCompare(b.variantId))) {
      const { rows } = await db.query(
        `UPDATE product_variants v SET stock = v.stock - $3 FROM products p
         WHERE v.id = $1 AND p.id = $2 AND v.product_id = p.id AND p.status = 'published' AND v.price_cents > 0 AND v.stock >= $3
         RETURNING v.price_cents, v.label, p.name, p.images->>0 AS image`,
        [item.variantId, item.productId, item.quantity])
      if (!rows[0]) throw new HttpError(422, 'An item in your bag is no longer available in that quantity')
      await db.query("INSERT INTO stock_movements (variant_id, change, reason) VALUES ($1,$2,'order')", [item.variantId, -item.quantity])
      lines.push({ ...item, ...rows[0] })
    }
    const subtotal = lines.reduce((sum, l) => sum + l.price_cents * l.quantity, 0)
    const shipping = d.deliveryMethod === 'standard' && subtotal >= FREE_STANDARD_FROM ? 0 : delivery[d.deliveryMethod]

    const customer = (await db.query(
      // Guest checkout must not overwrite an existing customer's details.
      `INSERT INTO customers (email, first_name, last_name, phone) VALUES ($1,$2,$3,$4)
       ON CONFLICT ((lower(email))) DO UPDATE SET email = customers.email RETURNING id`,
      [d.email, d.firstName, d.lastName, d.phone])).rows[0]
    const address = { fullName: `${d.firstName} ${d.lastName}`, phone: d.phone, ...d.address }
    const created = (await db.query(
      `INSERT INTO orders (reference, customer_id, subtotal_cents, delivery_cents, total_cents, delivery_method, payment_method, shipping_address)
       VALUES ('PM-' || nextval('order_reference'), $1,$2,$3,$4,$5,$6,$7) RETURNING id, reference`,
      [customer.id, subtotal, shipping, subtotal + shipping, d.deliveryMethod, d.paymentMethod, address])).rows[0]
    for (const l of lines)
      await db.query('INSERT INTO order_items (order_id, product_id, variant_id, name, variant_label, unit_price_cents, quantity, image) VALUES ($1,$2,$3,$4,$5,$6,$7,$8)',
        [created.id, l.productId, l.variantId, l.name, l.label, l.price_cents, l.quantity, l.image ?? ''])
    await db.query("INSERT INTO payments (order_id, provider, amount_cents) VALUES ($1,$2,$3)", [created.id, d.paymentMethod, subtotal + shipping])
    await db.query("INSERT INTO notifications (type,title,record) VALUES ('order','New order',$1)", [created.id])
    return { ...created, totalCents: subtotal + shipping }
  })
  const total = `$${(order.totalCents / 100).toFixed(2)}`
  await Promise.all([
    notifyStore(`New order ${order.reference}`, `Order ${order.reference}, total ${total}. Payment has not been taken.`),
    sendEmail(d.email, `We received your order ${order.reference}`, `Thank you. Order ${order.reference}, total ${total}. No payment has been taken yet; we will contact you.`),
  ])
  res.status(201).json({ reference: order.reference, totalCents: order.totalCents, paymentStatus: 'awaiting' })
})

export const orderRoutes = Router()
const withPayment = `SELECT o.*, c.email, c.first_name, c.last_name, p.status AS payment_status
  FROM orders o JOIN customers c ON c.id = o.customer_id LEFT JOIN payments p ON p.order_id = o.id`

orderRoutes.get('/orders', requireAdmin, can('orders:view'), async (req, res) => {
  const page = parse(z.coerce.number().int().min(1).default(1), req.query.page)
  const search = parse(z.string().max(100).default(''), req.query.search)
  res.json(await query(`${withPayment} WHERE strpos(lower(o.reference || ' ' || c.email || ' ' || c.first_name || ' ' || c.last_name), lower($1)) > 0 ORDER BY o.created_at DESC LIMIT 50 OFFSET $2`, [search, (page - 1) * 50]))
})
orderRoutes.get('/orders/:id', requireAdmin, can('orders:view'), async (req, res) => {
  const [order] = await query(`${withPayment} WHERE o.id = $1`, [req.params.id])
  if (!order) throw new HttpError(404, 'Order not found')
  res.json({ ...order, items: await query('SELECT * FROM order_items WHERE order_id = $1 ORDER BY id', [req.params.id]) })
})

const next: Record<string, string[]> = { pending: ['confirmed', 'cancelled'], confirmed: ['processing', 'cancelled'], processing: ['shipped', 'cancelled'], shipped: ['delivered'], delivered: [], cancelled: [] }

orderRoutes.patch('/orders/:id', requireAdmin, can('orders:manage'), async (req, res) => {
  // Payment status is deliberately not accepted here.
  const d = parse(z.strictObject({ status: z.enum(['confirmed', 'processing', 'shipped', 'delivered', 'cancelled']).optional(), notes: z.string().max(4000).optional() }), req.body)
  const id = String(req.params.id)
  await transaction(async (db) => {
    const { rows } = await db.query('SELECT status FROM orders WHERE id = $1 FOR UPDATE', [id])
    if (!rows[0]) throw new HttpError(404, 'Order not found')
    if (d.status && !next[rows[0].status].includes(d.status)) throw new HttpError(422, `An order that is ${rows[0].status} cannot become ${d.status}`)
    if (d.status === 'cancelled') {
      await db.query('UPDATE product_variants v SET stock = v.stock + i.quantity FROM (SELECT variant_id, sum(quantity) AS quantity FROM order_items WHERE order_id = $1 GROUP BY variant_id) i WHERE v.id = i.variant_id', [id])
      await db.query("INSERT INTO stock_movements (variant_id, change, reason, admin_id) SELECT i.variant_id, i.quantity, 'order cancelled', $2 FROM order_items i JOIN product_variants v ON v.id = i.variant_id WHERE i.order_id = $1", [id, res.locals.admin.id])
    }
    await db.query('UPDATE orders SET status = COALESCE($2, status), notes = COALESCE($3, notes) WHERE id = $1', [id, d.status ?? null, d.notes ?? null])
    await audit(res.locals.admin, 'order.updated', id, { status: d.status }, db)
  })
  res.json({ ok: true })
})
