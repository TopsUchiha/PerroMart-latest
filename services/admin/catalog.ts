'use server'

import { adminApi, cents, finish, photo, slug, text } from '@/services/admin/api'

export async function savePuppy(f: FormData) {
  await finish('/puppies', async () => {
    const id = encodeURIComponent(text(f, 'id'))
    const images = await photo(f)
    if (!id && !images) throw new Error('Add a photo')
    const data = { name: text(f, 'name'), breedId: text(f, 'breedId'), gender: text(f, 'gender'), dateOfBirth: text(f, 'dateOfBirth'), priceCents: text(f, 'price') ? cents(text(f, 'price')) : null, status: text(f, 'status'), colour: text(f, 'colour'), summary: text(f, 'summary'), description: text(f, 'description').split(/\n\s*\n/).filter(Boolean), published: f.has('published'), ...(images ? { images } : {}) }
    await adminApi(id ? `/puppies/${id}` : '/puppies', id ? 'PATCH' : 'POST', id ? data : { ...data, slug: slug(data.name), parents: [], verifiedHealthInfo: [] })
  })
}

export async function saveProduct(f: FormData) {
  await finish('/products', async () => {
    const id = encodeURIComponent(text(f, 'id'))
    const all = (key: string) => f.getAll(key).map((v) => String(v).trim())
    const [ids, labels, prices, was, stocks, oldStocks] = ['variantId', 'label', 'price', 'was', 'stock', 'oldStock'].map(all)
    const remove = all('remove')
    const sizes = ids.map((variantId, i) => ({ variantId, label: labels[i], price: prices[i], was: was[i], stock: Number(stocks[i]), oldStock: Number(oldStocks[i]) })).filter((v) => v.variantId || v.label || v.price)
    if (sizes.some((v) => !v.label || !(Number(v.price) > 0))) throw new Error('Every size needs a name and a price')
    const images = all('keep').sort((a) => (a === text(f, 'main') ? -1 : 1))
    for (const file of f.getAll('photos') as File[]) if (file.size) images.push((await adminApi('/media', 'POST', await file.arrayBuffer(), file.type)).url)
    if (!images.length) throw new Error('A product needs at least one picture')
    const data = {
      name: text(f, 'name'), categoryId: text(f, 'categoryId'), summary: text(f, 'summary'), status: text(f, 'status'), images,
      featured: f.has('featured'), variantLabel: text(f, 'variantLabel'), suitableBreedIds: all('breed'),
      description: text(f, 'description').split(/\n\s*\n/).filter(Boolean),
      specifications: text(f, 'specifications').split('\n').filter((l) => l.includes(':')).map((l) => ({ label: l.slice(0, l.indexOf(':')).trim(), value: l.slice(l.indexOf(':') + 1).trim() })),
    }
    const size = (v: (typeof sizes)[number]) => ({ label: v.label, priceCents: cents(v.price), compareAtCents: v.was ? cents(v.was) : null })
    const added = (v: (typeof sizes)[number]) => ({ ...size(v), stock: v.stock, sku: slug(`${data.name} ${v.label}`).slice(-40) })
    if (!id) return adminApi('/products', 'POST', { ...data, slug: slug(data.name), variants: sizes.map(added) })
    await adminApi(`/products/${id}`, 'PATCH', data)
    for (const v of sizes) {
      if (!v.variantId) await adminApi(`/products/${id}/variants`, 'POST', added(v))
      else if (!remove.includes(v.variantId)) {
        await adminApi(`/variants/${encodeURIComponent(v.variantId)}`, 'PATCH', size(v))
        if (v.stock !== v.oldStock) await adminApi(`/variants/${encodeURIComponent(v.variantId)}/stock`, 'POST', { change: v.stock - v.oldStock, reason: 'Admin edit' })
      }
    }
    for (const variantId of remove) await adminApi(`/variants/${encodeURIComponent(variantId)}`, 'DELETE')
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
