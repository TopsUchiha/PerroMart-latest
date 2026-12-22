'use server'

import { adminApi, finish, photo, slug } from '@/services/admin/api'

const paths: Record<string, string> = { breeds: '/breeds', categories: '/categories', orders: '/orders', enquiries: '/enquiries', customers: '/customers', reviews: '/reviews', staff: '/staff' }

/** The backend validates every field and checks the role. */
export async function saveRecord(f: FormData) {
  const section = String(f.get('section'))
  const path = paths[section]
  if (!path) return
  await finish(`/${section}`, async () => {
    const id = String(f.get('id') ?? '')
    const body: Record<string, any> = {}
    for (const [key, value] of f.entries()) if (typeof value === 'string' && !['section', 'id'].includes(key) && !key.startsWith('$')) body[key] = value.trim()
    if (body.status === '') delete body.status
    if (body.rating) body.rating = Number(body.rating)
    if (section === 'breeds') body.description = body.description.split(/\n\s*\n/).filter(Boolean)
    if (section === 'breeds' || section === 'categories') {
      const uploaded = await photo(f)
      if (uploaded) body.image = uploaded[0]
      else if (!id) throw new Error('Add a picture')
      if (!id) body.slug = slug(body.name)
    }
    await adminApi(id ? `${path}/${encodeURIComponent(id)}` : path, id ? 'PATCH' : 'POST', body)
  })
}
