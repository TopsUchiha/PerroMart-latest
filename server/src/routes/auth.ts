import { randomBytes } from 'node:crypto'
import { Router } from 'express'
import { rateLimit } from 'express-rate-limit'
import { z } from 'zod'
import { config } from '../config.ts'
import { emailReady, sendEmail } from '../email.ts'
import { query, transaction } from '../db.ts'
import { audit, HttpError, parse, requireAdmin, sha256, type AdminIdentity } from '../http.ts'
import { hashPassword, verifyPassword } from '../passwords.ts'
import { rolePermissions, type RoleName } from '../permissions.ts'

export const newPassword = z.string().min(12, 'Use at least 12 characters').max(128).regex(/[A-Za-z]/, 'Include a letter').regex(/\d/, 'Include a number')

// Compared against when the email is unknown, so both cases take the same time.
const decoy = hashPassword(randomBytes(16).toString('hex'))

export const authRoutes = Router()

authRoutes.post('/login', rateLimit({ windowMs: 15 * 60_000, limit: 50, standardHeaders: true, legacyHeaders: false }), async (req, res) => {
  const { email, password } = parse(z.object({ email: z.string().trim().toLowerCase().max(254), password: z.string().min(1).max(128) }), req.body)
  const [admin] = await query('SELECT *, locked_until > now() AS locked FROM admins WHERE lower(email) = $1', [email])
  const correct = await verifyPassword(password, admin?.password_hash ?? (await decoy))

  // One message for every failure, so nobody can discover which emails exist.
  const refused = new HttpError(401, 'Email or password is incorrect, or the account is temporarily locked')
  if (!admin || admin.locked || admin.status !== 'active') throw refused
  if (!correct) {
    await query(
      `UPDATE admins SET failed_logins = CASE WHEN failed_logins + 1 >= $2 THEN 0 ELSE failed_logins + 1 END,
         locked_until = CASE WHEN failed_logins + 1 >= $2 THEN now() + make_interval(mins => $3) ELSE locked_until END WHERE id = $1`,
      [admin.id, config.maxFailedLogins, config.lockMinutes],
    )
    await audit(admin, 'login.failed')
    throw refused
  }

  const token = randomBytes(32).toString('base64url')
  await query('UPDATE admins SET failed_logins = 0, locked_until = NULL WHERE id = $1', [admin.id])
  await query('DELETE FROM admin_sessions WHERE expires_at <= now()')
  const [session] = await query('INSERT INTO admin_sessions (token_hash, admin_id, expires_at) VALUES ($1,$2, now() + make_interval(mins => $3)) RETURNING expires_at', [sha256(token), admin.id, config.sessionMinutes])
  await audit(admin, 'login')
  const role = admin.role as RoleName
  res.json({ token, expiresAt: session.expires_at, admin: { email: admin.email, firstName: admin.first_name, lastName: admin.last_name, role, permissions: rolePermissions[role] } })
})

authRoutes.get('/me', requireAdmin, (_req, res) => {
  const { tokenHash: _, ...admin } = res.locals.admin as AdminIdentity
  res.json(admin)
})

authRoutes.post('/logout', requireAdmin, async (_req, res) => {
  const admin = res.locals.admin as AdminIdentity
  await query('DELETE FROM admin_sessions WHERE token_hash = $1', [admin.tokenHash])
  await audit(admin, 'logout')
  res.json({ ok: true })
})

authRoutes.post('/change-password', requireAdmin, async (req, res) => {
  const admin = res.locals.admin as AdminIdentity
  const data = parse(z.object({ currentPassword: z.string().max(128), newPassword }), req.body)
  const [row] = await query('SELECT password_hash FROM admins WHERE id = $1', [admin.id])
  if (!(await verifyPassword(data.currentPassword, row.password_hash))) throw new HttpError(403, 'Current password is incorrect')
  const hash = await hashPassword(data.newPassword)
  await transaction(async (db) => {
    await db.query('UPDATE admins SET password_hash = $2 WHERE id = $1', [admin.id, hash])
    await db.query('DELETE FROM admin_sessions WHERE admin_id = $1 AND token_hash <> $2', [admin.id, admin.tokenHash])
    await audit(admin, 'password.changed', admin.id, {}, db)
  })
  res.json({ ok: true })
})

const resetLimit = rateLimit({ windowMs: 15 * 60_000, limit: 20, standardHeaders: true, legacyHeaders: false })

authRoutes.post('/password-reset', resetLimit, async (req, res) => {
  const { email } = parse(z.object({ email: z.string().trim().toLowerCase().max(254) }), req.body)
  if (!emailReady() || !process.env.ADMIN_RESET_URL) throw new HttpError(503, 'Password reset emails are not set up yet')
  const [admin] = await query("SELECT id, email FROM admins WHERE lower(email) = $1 AND status = 'active'", [email])
  res.json({ ok: true }) // The same answer whether or not the account exists.
  if (!admin) return
  const token = randomBytes(32).toString('base64url')
  await query('DELETE FROM password_resets WHERE admin_id = $1', [admin.id])
  await query("INSERT INTO password_resets VALUES ($1,$2, now() + interval '30 minutes')", [sha256(token), admin.id])
  await sendEmail(admin.email, 'Reset your PerroMart password', `This link works once, for 30 minutes:\n${process.env.ADMIN_RESET_URL}?token=${token}`)
})

authRoutes.post('/password-reset/confirm', resetLimit, async (req, res) => {
  const d = parse(z.object({ token: z.string().min(1).max(200), password: newPassword }), req.body)
  const hash = await hashPassword(d.password)
  await transaction(async (db) => {
    const { rows } = await db.query('DELETE FROM password_resets WHERE token_hash = $1 AND expires_at > now() RETURNING admin_id', [sha256(d.token)])
    if (!rows[0]) throw new HttpError(400, 'This reset link is invalid or has expired')
    const id = rows[0].admin_id
    await db.query('UPDATE admins SET password_hash = $2, failed_logins = 0, locked_until = NULL WHERE id = $1', [id, hash])
    await db.query('DELETE FROM admin_sessions WHERE admin_id = $1', [id])
    await audit(null, 'password.reset', id, {}, db)
  })
  res.json({ ok: true })
})
