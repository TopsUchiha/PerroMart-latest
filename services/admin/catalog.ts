'use server'

import { adminApi, cents, finish, photo, slug, text } from '@/services/admin/api'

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
    const data = { name: text(f, 'name'), categoryId: text(f, 'categoryId'), summary: text(f, 'summary'), status: text(f, 'status'), ...(text(f, 'description') ? { description: text(f, 'description').split(/\n\s*\n/).filter(Boolean) } : {}), ...(images ? { images } : {}) }
    const priceCents = cents(text(f, 'price'))
    const stock = Number(text(f, 'stock'))
    if (!id) return adminApi('/products', 'POST', { ...data, slug: slug(data.name), description: data.description ?? [data.summary], specifications: [], suitableBreedIds: [], variants: [{ label: 'Standard', priceCents, stock, sku: slug(data.name).slice(-40) }] })
    await adminApi(`/products/${id}`, 'PATCH', data)
    const variant = text(f, 'variantId')
    if (!variant) return
    await adminApi(`/variants/${variant}`, 'PATCH', { priceCents })
    const change = stock - Number(text(f, 'oldStock'))
    if (change) await adminApi(`/variants/${variant}/stock`, 'POST', { change, reason: 'Admin edit' })
  })
}

export async function saveOption(f: FormData) {
  await finish('/products', async () => {
    const variant = encodeURIComponent(text(f, 'variantId'))
    await adminApi(`/variants/${variant}`, 'PATCH', { priceCents: cents(text(f, 'price')) })
    const change = Number(text(f, 'stock')) - Number(text(f, 'oldStock'))
    if (change) await adminApi(`/variants/${variant}/stock`, 'POST', { change, reason: 'Admin edit' })
  })
}

export async function removeItem(f: FormData) {
  const kind = text(f, 'kind') as 'puppies' | 'products' | 'media' | 'breeds' | 'categories'
  if (!['puppies', 'products', 'media', 'breeds', 'categories'].includes(kind)) return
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
