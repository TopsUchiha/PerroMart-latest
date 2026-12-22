import 'server-only'
import { SESSION_COOKIE } from '@/lib/admin/config'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { adminHref } from '@/lib/admin/config'
import { requireAdmin } from '@/lib/admin/session'

export async function adminApi<T = any>(path: string, method = 'GET', body?: unknown, type = 'application/json'): Promise<T> {
  await requireAdmin()
  const res = await fetch(new URL(`/admin${path}`, process.env.BACKEND_API_URL), {
    method, cache: 'no-store',
    headers: { Authorization: `Bearer ${process.env.BACKEND_SERVICE_TOKEN}`, 'x-admin-session': (await cookies()).get(SESSION_COOKIE)?.value ?? '', 'Content-Type': type },
    body: body instanceof ArrayBuffer ? body : body === undefined ? undefined : JSON.stringify(body),
  })
  const data = await res.json()
  if (!res.ok) throw new Error(data.error ?? 'Request failed')
  return data
}

export const text = (f: FormData, key: string) => String(f.get(key) ?? '').trim()
export const slug = (name: string) => `${name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60)}-${Date.now().toString(36).slice(-4)}`
export const cents = (value: string) => Math.round(Number(value) * 100)

export async function photo(f: FormData) {
  const file = f.get('photo') as File | null
  if (!file?.size) return undefined
  return [(await adminApi('/media', 'POST', await file.arrayBuffer(), file.type)).url as string]
}

export async function finish(page: string, work: () => Promise<unknown>) {
  let query = 'saved=1'
  try { await work() } catch (error) { query = `error=${encodeURIComponent((error as Error).message)}` }
  redirect(`${adminHref(page)}?${query}`)
}

