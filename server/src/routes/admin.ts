import { Router } from 'express'
import { z } from 'zod'
import { query, transaction } from '../db.ts'
import { audit, can, HttpError, parse, requireAdmin, type AdminIdentity } from '../http.ts'
import { hashPassword } from '../passwords.ts'
import { roleNames } from '../permissions.ts'
import { newPassword } from './auth.ts'

const page = z.object({ page: z.coerce.number().int().min(1).default(1) })
const PAGE = 50
const offset = (input: unknown) => (parse(page, input).page - 1) * PAGE

export const adminRoutes = Router()
adminRoutes.use(requireAdmin)

adminRoutes.get('/enquiries', can('enquiries:view'), async (req, res) => {
  res.json(await query(
    `SELECT e.id, e.name, e.email, e.phone, e.message, e.status, e.notes, e.created_at, p.name AS puppy, b.name AS breed
     FROM enquiries e JOIN puppies p ON p.id = e.puppy_id JOIN breeds b ON b.id = p.breed_id
     ORDER BY e.created_at DESC LIMIT ${PAGE} OFFSET $1`, [offset(req.query)]))
})

adminRoutes.patch('/enquiries/:id', can('enquiries:manage'), async (req, res) => {
  const admin = res.locals.admin as AdminIdentity
  const data = parse(z.object({ status: z.enum(['new', 'in_progress', 'closed']).optional(), notes: z.string().max(4000).optional() }), req.body)
  await transaction(async (db) => {
    const result = await db.query('UPDATE enquiries SET status = COALESCE($2, status), notes = COALESCE($3, notes) WHERE id = $1', [req.params.id, data.status ?? null, data.notes ?? null])
    if (!result.rowCount) throw new HttpError(404, 'Enquiry not found')
    await audit(admin, 'enquiry.updated', String(req.params.id), { status: data.status }, db)
  })
  res.json({ ok: true })
})

adminRoutes.get('/activity', can('activity:view'), async (req, res) => {
  res.json(await query(`SELECT admin_email, action, record, details, created_at FROM audit_log ORDER BY id DESC LIMIT ${PAGE} OFFSET $1`, [offset(req.query)]))
})

adminRoutes.get('/staff', can('roles:manage'), async (_req, res) => {
  res.json(await query('SELECT id, email, first_name, last_name, role, status, created_at FROM admins ORDER BY created_at'))
})

const staff = z.object({ email: z.string().trim().toLowerCase().email(), firstName: z.string().trim().min(1).max(80), lastName: z.string().trim().min(1).max(80), role: z.enum(roleNames), password: newPassword })

adminRoutes.post('/staff', can('roles:manage'), async (req, res) => {
  const d = parse(staff, req.body)
  const hash = await hashPassword(d.password)
  const id = await transaction(async (db) => {
    const { rows } = await db.query(
      'INSERT INTO admins (email,first_name,last_name,role,password_hash) VALUES ($1,$2,$3,$4,$5) ON CONFLICT DO NOTHING RETURNING id',
      [d.email, d.firstName, d.lastName, d.role, hash])
    if (!rows[0]) throw new HttpError(409, 'That email already has a staff account')
    await audit(res.locals.admin, 'staff.created', rows[0].id, { role: d.role }, db)
    return rows[0].id
  })
  res.status(201).json({ id })
})

adminRoutes.patch('/staff/:id', can('roles:manage'), async (req, res) => {
  const admin = res.locals.admin as AdminIdentity
  const d = parse(z.object({ role: z.enum(roleNames).optional(), status: z.enum(['active', 'suspended']).optional() }), req.body)
  // Also guarantees at least one active Super Administrator always remains.
  if (req.params.id === admin.id) throw new HttpError(400, 'You cannot change your own role or status')
  await transaction(async (db) => {
    const result = await db.query('UPDATE admins SET role = COALESCE($2, role), status = COALESCE($3, status) WHERE id = $1', [req.params.id, d.role ?? null, d.status ?? null])
    if (!result.rowCount) throw new HttpError(404, 'Staff member not found')
    await db.query('DELETE FROM admin_sessions WHERE admin_id = $1', [req.params.id])
    await audit(admin, 'staff.updated', String(req.params.id), d, db)
  })
  res.json({ ok: true })
})
