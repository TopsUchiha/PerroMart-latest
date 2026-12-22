'use server'

import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { adminHref } from '@/lib/admin/config'
import { requireAdmin } from '@/lib/admin/session'

export async function adminApi<T = any>(path: string, method = 'GET', body?: unknown, type = 'application/json'): Promise<T> {
  await requireAdmin()
  const res = await fetch(new URL(`/admin${path}`, process.env.BACKEND_API_URL), {
    method, cache: 'no-store',
    headers: { Authorization: `Bearer ${process.env.BACKEND_SERVICE_TOKEN}`, 'x-admin-session': (await cookies()).get('pm_admin_session')?.value ?? '', 'Content-Type': type },
    body: body instanceof ArrayBuffer ? body : body === undefined ? undefined : JSON.stringify(body),
  })
  const data = await res.json()
  if (!res.ok) throw new Error(data.error ?? 'Request failed')
  return data
}

const text = (f: FormData, key: string) => String(f.get(key) ?? '').trim()
const slug = (name: string) => `${name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60)}-${Date.now().toString(36).slice(-4)}`
const cents = (value: string) => Math.round(Number(value) * 100)

async function photo(f: FormData) {
  const file = f.get('photo') as File | null
  if (!file?.size) return undefined
  return [(await adminApi('/media', 'POST', await file.arrayBuffer(), file.type)).url as string]
}

async function finish(page: string, work: () => Promise<unknown>) {
  let query = 'saved=1'
  try { await work() } catch (error) { query = `error=${encodeURIComponent((error as Error).message)}` }
  redirect(`${adminHref(page)}?${query}`)
}

export async function savePuppy(f: FormData) {
  await finish('/puppies', async () => {
    const id = text(f, 'id')
    const images = await photo(f)
    if (!id && !images) throw new Error('Add a photo')
    const data = { name: text(f, 'name'), breedId: text(f, 'breedId'), gender: text(f, 'gender'), dateOfBirth: text(f, 'dateOfBirth'), priceCents: text(f, 'price') ? cents(text(f, 'price')) : null, status: text(f, 'status'), colour: text(f, 'colour'), summary: text(f, 'summary'), description: text(f, 'description').split(/\n\s*\n/).filter(Boolean), published: f.has('published'), ...(images ? { images } : {}) }
    await adminApi(id ? `/puppies/${id}` : '/puppies', id ? 'PATCH' : 'POST', id ? data : { ...data, slug: slug(data.name), parents: [], verifiedHealthInfo: [] })
  })
}

export async function saveProduct(f: FormData) {
  await finish('/products', async () => {
    const id = text(f, 'id')
    const images = await photo(f)
    if (!id && !images) throw new Error('Add a photo')
    const data = { name: text(f, 'name'), categoryId: text(f, 'categoryId'), summary: text(f, 'summary'), status: text(f, 'status'), ...(images ? { images } : {}) }
    const priceCents = cents(text(f, 'price'))
    const stock = Number(text(f, 'stock'))
    if (!id) return adminApi('/products', 'POST', { ...data, slug: slug(data.name), description: [data.summary], specifications: [], suitableBreedIds: [], variants: [{ label: 'Standard', priceCents, stock, sku: slug(data.name).slice(-40) }] })
    await adminApi(`/products/${id}`, 'PATCH', data)
    const variant = text(f, 'variantId')
    if (!variant) return
    await adminApi(`/variants/${variant}`, 'PATCH', { priceCents })
    const change = stock - Number(text(f, 'oldStock'))
    if (change) await adminApi(`/variants/${variant}/stock`, 'POST', { change, reason: 'Admin edit' })
  })
}

export async function removeItem(f: FormData) {
  const kind = text(f, 'kind') as 'puppies' | 'products' | 'media'
  if (!['puppies', 'products', 'media'].includes(kind)) return
  await finish(`/${kind}`, () => adminApi(`/${kind}/${encodeURIComponent(text(f, 'id'))}`, 'DELETE'))
}

export async function uploadPicture(f: FormData) {
  await finish('/media', async () => {
    const uploaded = await photo(f)
    if (!uploaded) throw new Error('Choose a picture')
    const oldId = text(f, 'replaceId')
    if (!oldId) return
    const added = (await adminApi<any[]>('/media')).find((m) => m.url === uploaded[0])
    await adminApi(`/media/${encodeURIComponent(oldId)}/replace`, 'POST', { withId: added.id })
  })
}
