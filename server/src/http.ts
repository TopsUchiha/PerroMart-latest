import { createHash, timingSafeEqual } from 'node:crypto'
import type { NextFunction, Request, Response } from 'express'
import type pg from 'pg'
import { z } from 'zod'
import { config } from './config.js'
import { pool, query } from './db.js'
import { rolePermissions, type Permission, type RoleName } from './permissions.js'

export class HttpError extends Error {
  constructor(readonly status: number, message: string) {
    super(message)
  }
}

export const sha256 = (value: string) => createHash('sha256').update(value).digest('hex')

export function parse<S extends z.ZodType>(schema: S, input: unknown): z.infer<S> {
  const result = schema.safeParse(input)
  if (!result.success) throw new HttpError(422, result.error.issues[0]?.message ?? 'Invalid input')
  return result.data
}

/** Only the website, which holds the shared secret, may call this server. */
export function requireService(req: Request, _res: Response, next: NextFunction) {
  const sent = Buffer.from(sha256(req.get('authorization') ?? ''))
  const expected = Buffer.from(sha256(`Bearer ${config.serviceToken}`))
  if (!timingSafeEqual(sent, expected)) throw new HttpError(401, 'Not allowed')
  next()
}

export interface AdminIdentity {
  id: string
  email: string
  firstName: string
  lastName: string
  role: RoleName
  permissions: Permission[]
  tokenHash: string
}

/** Checks the signed-in staff member on every request, so suspension takes effect immediately. */
export async function requireAdmin(req: Request, res: Response, next: NextFunction) {
  const token = req.get('x-admin-session')
  if (!token) throw new HttpError(401, 'Sign in required')
  const tokenHash = sha256(token)
  const [row] = await query(
    `SELECT a.id, a.email, a.first_name, a.last_name, a.role FROM admin_sessions s JOIN admins a ON a.id = s.admin_id
     WHERE s.token_hash = $1 AND s.expires_at > now() AND a.status = 'active'`,
    [tokenHash],
  )
  if (!row) throw new HttpError(401, 'Your session has expired')
  const role = row.role as RoleName
  res.locals.admin = { id: row.id, email: row.email, firstName: row.first_name, lastName: row.last_name, role, permissions: rolePermissions[role], tokenHash } satisfies AdminIdentity
  next()
}

export const can = (permission: Permission) => (_req: Request, res: Response, next: NextFunction) => {
  if (!(res.locals.admin as AdminIdentity).permissions.includes(permission)) throw new HttpError(403, 'Your role does not allow this')
  next()
}

export async function audit(admin: { id: string; email: string } | null, action: string, record?: string, details: object = {}, db: pg.Pool | pg.PoolClient = pool) {
  await db.query('INSERT INTO audit_log (admin_id, admin_email, action, record, details) VALUES ($1,$2,$3,$4,$5)', [admin?.id ?? null, admin?.email ?? null, action, record ?? null, details])
}
