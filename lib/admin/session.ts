import 'server-only'
import { cookies } from 'next/headers'
import { notFound, redirect } from 'next/navigation'
import { roles } from '@/data/admin-demo'
import { adminHref, adminSlug, SESSION_COOKIE } from '@/lib/admin/config'
import { apiRequest } from '@/services/api-client'
import type { Permission, Role, RoleName } from '@/types'

/** The cookie holds only the backend's session token. The backend verifies it on every page. */
// Never readable by page scripts and never sent with requests that start on another site.
const options = { httpOnly: true, sameSite: 'strict', secure: process.env.NODE_ENV === 'production', path: '/' } as const

export async function startSession(token: string, expiresAt: string) {
  ;(await cookies()).set(SESSION_COOKIE, token, { ...options, expires: new Date(expiresAt) })
}

export async function endSession() {
  const store = await cookies()
  const token = store.get(SESSION_COOKIE)?.value
  if (token) await apiRequest('/admin/auth/logout', { method: 'POST', session: token })
  // A "__Host-" cookie can only be cleared by a Secure header, so it is overwritten as expired.
  store.set(SESSION_COOKIE, '', { ...options, maxAge: 0 })
}

/** Call at the top of every admin page. Redirects when signed out, expired or not permitted. */
export async function requireAdmin(permission?: Permission): Promise<Role> {
  if (!adminSlug()) notFound()
  const token = (await cookies()).get(SESSION_COOKIE)?.value
  if (!token) redirect(adminHref('/login'))
  const result = await apiRequest<{ role: RoleName; permissions: Permission[] }>('/admin/auth/me', { method: 'GET', session: token })
  if (!result.ok || !result.data) redirect(adminHref('/session-expired'))
  const { role: name, permissions } = result.data
  const role = roles.find((r) => r.name === name)
  if (!role || (permission && !permissions.includes(permission))) redirect(adminHref('/unauthorized'))
  return { ...role, permissions }
}
