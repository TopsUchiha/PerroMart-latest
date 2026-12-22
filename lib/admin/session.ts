import 'server-only'
import { cookies } from 'next/headers'
import { notFound, redirect } from 'next/navigation'
import { roles } from '@/data/admin-demo'
import { adminHref, adminSlug } from '@/lib/admin/config'
import { apiRequest } from '@/services/api-client'
import type { Permission, Role, RoleName } from '@/types'

/** The cookie holds only the backend's session token. The backend verifies it on every page. */
const COOKIE = 'pm_admin_session'

export async function startSession(token: string, expiresAt: string) {
  ;(await cookies()).set(COOKIE, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    expires: new Date(expiresAt),
  })
}

export async function endSession() {
  const store = await cookies()
  const token = store.get(COOKIE)?.value
  if (token) await apiRequest('/admin/auth/logout', { method: 'POST', session: token })
  store.delete({ name: COOKIE, path: '/' })
}

/** Call at the top of every admin page. Redirects when signed out, expired or not permitted. */
export async function requireAdmin(permission?: Permission): Promise<Role> {
  if (!adminSlug()) notFound()
  const token = (await cookies()).get(COOKIE)?.value
  if (!token) redirect(adminHref('/login'))
  const result = await apiRequest<{ role: RoleName; permissions: Permission[] }>('/admin/auth/me', { method: 'GET', session: token })
  if (!result.ok || !result.data) redirect(adminHref('/session-expired'))
  const { role: name, permissions } = result.data
  const role = roles.find((r) => r.name === name)
  if (!role || (permission && !permissions.includes(permission))) redirect(adminHref('/unauthorized'))
  return { ...role, permissions }
}
