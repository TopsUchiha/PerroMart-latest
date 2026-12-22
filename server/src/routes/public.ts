import { Router } from 'express'
import { z } from 'zod'
import { query, transaction } from '../db.js'
import { notifyStore } from '../email.js'
import { HttpError, parse } from '../http.js'

// These mirror the checks the website already makes; the server never relies on them having run.
const name = z.string().trim().min(2).max(80)
const email = z.string().trim().toLowerCase().email().max(254)
const enquiry = z.object({ name, email, phone: z.string().trim().regex(/^[+()\d\s-]{7,20}$/), puppyId: z.string().min(1).max(64), message: z.string().trim().min(10).max(2000) })
const contact = z.object({ name, email, subject: z.string().trim().min(3).max(120), message: z.string().trim().min(10).max(2000) })

export const publicRoutes = Router()

publicRoutes.post('/newsletter/subscriptions', async (req, res) => {
  const data = parse(z.object({ email }), req.body)
  await query('INSERT INTO newsletter_subscribers (email) VALUES ($1) ON CONFLICT DO NOTHING', [data.email])
  res.status(201).json({ received: true })
})

publicRoutes.post('/contact-messages', async (req, res) => {
  const d = parse(contact, req.body)
  await transaction(async (db) => {
    const { rows } = await db.query('INSERT INTO contact_messages (name,email,subject,message) VALUES ($1,$2,$3,$4) RETURNING id', [d.name, d.email, d.subject, d.message])
    await db.query("INSERT INTO notifications (type,title,record) VALUES ('contact','New contact message',$1)", [rows[0].id])
  })
  await notifyStore(`Website message: ${d.subject}`, `From ${d.name} <${d.email}>\n\n${d.message}`)
  res.status(201).json({ received: true })
})

publicRoutes.post('/puppy-enquiries', async (req, res) => {
  const d = parse(enquiry, req.body)
  const [puppy] = await query("SELECT id FROM puppies WHERE id = $1 AND published AND archived_at IS NULL AND status <> 'sold'", [d.puppyId])
  if (!puppy) throw new HttpError(422, 'That puppy is not available')
  // An enquiry never changes a puppy's availability.
  await transaction(async (db) => {
    const { rows } = await db.query('INSERT INTO enquiries (puppy_id,name,email,phone,message) VALUES ($1,$2,$3,$4,$5) RETURNING id', [d.puppyId, d.name, d.email, d.phone, d.message])
    await db.query("INSERT INTO notifications (type,title,record) VALUES ('enquiry','New puppy enquiry',$1)", [rows[0].id])
  })
  await notifyStore('New puppy enquiry', `From ${d.name} <${d.email}>, ${d.phone}\n\n${d.message}`)
  res.status(201).json({ received: true })
})

// Held as "pending" until a staff member publishes it.
const review = z.object({ productId: z.string().min(1).max(64), customerName: name, rating: z.coerce.number().int().min(1).max(5), title: z.string().trim().min(2).max(120), body: z.string().trim().min(5).max(2000) })
publicRoutes.post('/reviews', async (req, res) => {
  const d = parse(review, req.body)
  const rows = await query("INSERT INTO reviews (product_id,customer_name,rating,title,body,status) SELECT id,$2,$3,$4,$5,'pending' FROM products WHERE id = $1 AND status = 'published' RETURNING id", [d.productId, d.customerName, d.rating, d.title, d.body])
  if (!rows.length) throw new HttpError(422, 'That product is not available')
  res.status(201).json({ received: true })
})
