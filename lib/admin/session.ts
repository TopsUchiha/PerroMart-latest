import 'server-only'
import { cookies } from 'next/headers'
import { notFound, redirect } from 'next/navigation'
import { roles } from '@/data/admin-demo'
import { isAdminDemoEnabled } from '@/lib/admin/config'
import type { Permission, Role } from '@/types'

/**
 * Demo sessions only: the cookie holds a chosen role and an expiry, and proves nothing.
 * Replace this module with server-verified sessions when the backend exists.
 */
const COOKIE = 'pm_admin_demo'
const SESSION_MS = 60 * 60 * 1000

export async function startDemoSession(roleName: string) {
  const role = roles.find((r) => r.name === roleName)
  if (!isAdminDemoEnabled() || !role) return false
  ;(await cookies()).set(COOKIE, `${role.name}.${Date.now() + SESSION_MS}`, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/admin',
    maxAge: 24 * 60 * 60,
  })
  return true
}

export async function endSession() {
  ;(await cookies()).delete({ name: COOKIE, path: '/admin' })
}

/** Call at the top of every admin page. Redirects when signed out, expired or not permitted. */
export async function requireAdmin(permission?: Permission): Promise<Role> {
  if (!isAdminDemoEnabled()) notFound()
  const [name, expires] = ((await cookies()).get(COOKIE)?.value ?? '').split('.')
  const role = roles.find((r) => r.name === name)
  if (!role) redirect('/admin/login')
  if (!(Number(expires) > Date.now())) redirect('/admin/session-expired')
  if (permission && !role.permissions.includes(permission)) redirect('/admin/unauthorized')
  return role
}
