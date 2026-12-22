// Runs against an empty throwaway database: TEST_DATABASE_URL=postgresql://... npm test
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { after, before, test } from 'node:test'
import type { AddressInfo } from 'node:net'

const url = process.env.TEST_DATABASE_URL
if (!url || !/localhost|127\.0\.0\.1/.test(url)) throw new Error('TEST_DATABASE_URL must point to a local, disposable database')
process.env.DATABASE_URL = url
process.env.BACKEND_SERVICE_TOKEN = 't'.repeat(40)

const run = (...args: string[]) => execFileSync('npx', ['tsx', ...args], { env: process.env, encoding: 'utf8' })
let base = ''
let close: () => Promise<void>
let db: typeof import('../src/db.ts')

before(async () => {
  db = await import('../src/db.ts')
  await db.query('DROP SCHEMA public CASCADE; CREATE SCHEMA public')
  run('scripts/migrate.ts')
  run('scripts/seed.ts')
  run('scripts/seed.ts') // a second run must change nothing
  const { app } = await import('../src/app.ts')
  const server = app.listen(0)
  base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`
  close = async () => {
    server.close()
    await db.pool.end()
  }
})
after(() => close())

let visitors = 0
async function call(method: string, path: string, body?: unknown, session?: string, auth = `Bearer ${'t'.repeat(40)}`) {
  const res = await fetch(base + path, { method, headers: { authorization: auth, 'content-type': 'application/json', 'x-client-ip': `198.51.100.${++visitors % 250}`, ...(session ? { 'x-admin-session': session } : {}) }, body: body === undefined ? undefined : typeof body === 'string' ? body : JSON.stringify(body) })
  return { status: res.status, body: (await res.json()) as any }
}
const login = async (email: string, password: string) => call('POST', '/admin/auth/login', { email, password })

let boss = ''
let bossPassword = ''

test('refuses callers without the website secret', async () => {
  assert.equal((await call('POST', '/newsletter/subscriptions', { email: 'a@b.com' }, undefined, 'Bearer wrong')).status, 401)
  assert.equal((await fetch(base + '/health')).status, 200)
})

test('public forms are validated and saved', async () => {
  assert.equal((await call('POST', '/newsletter/subscriptions', { email: 'A@b.com' })).status, 201)
  assert.equal((await call('POST', '/newsletter/subscriptions', { email: 'a@b.com' })).status, 201)
  assert.equal((await db.query('SELECT * FROM newsletter_subscribers')).length, 1)
  assert.equal((await call('POST', '/contact-messages', { name: 'Ann', email: 'a@b.com', subject: "'; DROP TABLE admins;--", message: 'Hello there, a question' })).status, 201)
  assert.equal((await call('POST', '/contact-messages', { name: 'A' })).status, 422)
  assert.equal((await call('POST', '/contact-messages', '{broken')).status, 400)
  const [puppy] = await db.query("SELECT id, status FROM puppies WHERE status = 'available' LIMIT 1")
  const enquiry = { name: 'Ann', email: 'a@b.com', phone: '+1 330 555 0100', puppyId: puppy.id, message: 'Is this puppy still here?' }
  assert.equal((await call('POST', '/puppy-enquiries', enquiry)).status, 201)
  assert.equal((await call('POST', '/puppy-enquiries', { ...enquiry, puppyId: 'nope' })).status, 422)
  assert.equal((await db.query('SELECT status FROM puppies WHERE id = $1', [puppy.id]))[0].status, 'available')
})

test('sign-in, roles and permissions are enforced by the server', async () => {
  bossPassword = run('scripts/create-admin.ts', 'boss@example.com', 'Big', 'Boss').match(/\n  (\S+)\n/)![1]
  assert.equal((await login('boss@example.com', 'wrong-password')).status, 401)
  assert.equal((await login('nobody@example.com', 'wrong-password')).status, 401)
  const signedIn = await login('BOSS@example.com', bossPassword)
  assert.equal(signedIn.status, 200)
  boss = signedIn.body.token
  assert.equal((await call('GET', '/admin/auth/me')).status, 401)
  assert.equal((await call('GET', '/admin/auth/me', undefined, 'made-up')).status, 401)
  assert.equal((await call('GET', '/admin/enquiries', undefined, boss)).body.length, 1)

  const staff = { email: 'pm@example.com', firstName: 'Pat', lastName: 'Lee', role: 'product_manager', password: 'long-password-123' }
  const made = await call('POST', '/admin/staff', staff, boss)
  assert.equal(made.status, 201)
  assert.equal((await call('POST', '/admin/staff', staff, boss)).status, 409)
  const pm = (await login(staff.email, staff.password)).body.token
  for (const path of ['/admin/enquiries', '/admin/staff', '/admin/activity']) assert.equal((await call('GET', path, undefined, pm)).status, 403, path)
  assert.equal((await call('POST', '/admin/staff', { ...staff, email: 'x@example.com', role: 'super_admin' }, pm)).status, 403)

  assert.equal((await call('PATCH', `/admin/staff/${made.body.id}`, { status: 'suspended' }, boss)).status, 200)
  assert.equal((await call('GET', '/admin/auth/me', undefined, pm)).status, 401)
  assert.equal((await login(staff.email, staff.password)).status, 401)

  const [me] = await db.query("SELECT id FROM admins WHERE email = 'boss@example.com'")
  assert.equal((await call('PATCH', `/admin/staff/${me.id}`, { role: 'order_manager' }, boss)).status, 400)
})

test('repeated wrong passwords lock the account', async () => {
  for (let i = 0; i < 5; i++) await login('boss@example.com', 'wrong-password')
  assert.equal((await login('boss@example.com', bossPassword)).status, 401)
  await db.query('UPDATE admins SET locked_until = NULL')
  assert.equal((await login('boss@example.com', bossPassword)).status, 200)
})

test('expired and signed-out sessions stop working', async () => {
  const token = (await login('boss@example.com', bossPassword)).body.token
  assert.equal((await call('POST', '/admin/auth/logout', {}, token)).status, 200)
  assert.equal((await call('GET', '/admin/auth/me', undefined, token)).status, 401)
  await db.query("UPDATE admin_sessions SET expires_at = now() - interval '1 second'")
  assert.equal((await call('GET', '/admin/auth/me', undefined, boss)).status, 401)
})

test('activity log cannot be altered, and no secrets are in it', async () => {
  await assert.rejects(db.query('DELETE FROM audit_log'))
  await assert.rejects(db.query("UPDATE audit_log SET action = 'x'"))
  assert.doesNotMatch(JSON.stringify(await db.query('SELECT * FROM audit_log')), /long-password|scrypt|password_hash/)
})

const png = Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), Buffer.alloc(32)])

test('catalogue, stock, orders, pictures and content', async () => {
  await db.query('UPDATE admins SET locked_until = NULL')
  const s = (await login('boss@example.com', bossPassword)).body.token
  const get = async (path: string) => (await call('GET', path, undefined, s)).body

  const [breed] = await get('/admin/breeds')
  const puppy = { slug: 'test-pup', name: 'Test', breedId: breed.id, gender: 'male', dateOfBirth: '2026-10-01', priceCents: 120000 }
  const made = await call('POST', '/admin/puppies', puppy, s)
  assert.equal(made.status, 201, JSON.stringify(made.body))
  assert.equal((await call('POST', '/admin/puppies', puppy, s)).status, 409)
  assert.equal((await call('PATCH', `/admin/puppies/${made.body.id}`, { published: true }, s)).status, 200)
  assert.equal((await call('PATCH', `/admin/puppies/${made.body.id}`, { 'name = 1; --': 1 }, s)).status, 422)
  assert.equal((await db.query('SELECT price_cents FROM puppies WHERE id = $1', [made.body.id]))[0].price_cents, 120000)
  assert.equal((await call('DELETE', `/admin/breeds/${breed.id}`, undefined, s)).status, 200)
  await db.query('UPDATE breeds SET archived_at = NULL')

  const [category] = await get('/admin/categories')
  assert.equal((await call('DELETE', `/admin/categories/${category.id}`, undefined, s)).status, 409)
  const item = await call('POST', '/admin/products', { slug: 'test-item', name: 'Item', categoryId: category.id, status: 'published', variants: [{ label: 'One', priceCents: 1000, stock: 3, sku: 'TEST-1' }] }, s)
  assert.equal(item.status, 201, JSON.stringify(item.body))
  const [variant] = await db.query("SELECT id FROM product_variants WHERE sku = 'TEST-1'")
  assert.equal((await call('POST', `/admin/variants/${variant.id}/stock`, { change: -10, reason: 'count' }, s)).status, 422)

  const checkout = { firstName: 'Ann', lastName: 'Lee', email: 'ann@example.com', phone: '+1 330 555 0100', address: { line1: '1 Main St', line2: '', city: 'Akron', state: 'OH', postcode: '44301', country: 'United States' }, deliveryMethod: 'standard', paymentMethod: 'card', items: [{ productId: item.body.id, variantId: variant.id, quantity: 2, price: 1 }] }
  const order = await call('POST', '/orders', checkout)
  assert.deepEqual([order.status, order.body.totalCents, order.body.paymentStatus], [201, 2495, 'awaiting'])
  assert.equal((await call('POST', '/orders', checkout)).status, 422, 'cannot oversell')
  const [saved] = await get('/admin/orders')
  assert.equal((await call('PATCH', `/admin/orders/${saved.id}`, { paymentStatus: 'paid' }, s)).status, 422)
  assert.equal((await call('PATCH', `/admin/orders/${saved.id}`, { status: 'delivered' }, s)).status, 422)
  assert.equal((await call('PATCH', `/admin/orders/${saved.id}`, { status: 'cancelled' }, s)).status, 200)
  assert.equal((await db.query('SELECT stock FROM product_variants WHERE id = $1', [variant.id]))[0].stock, 3)
  assert.equal((await get('/admin/reports/summary')).paidSalesCents, 0)
  assert.equal((await get('/admin/customers'))[0].orders, 1)

  const upload = async (data: Buffer) => {
    const res = await fetch(`${base}/admin/media?alt=Pup`, { method: 'POST', headers: { authorization: `Bearer ${'t'.repeat(40)}`, 'x-admin-session': s, 'content-type': 'image/png' }, body: new Uint8Array(data) })
    return { status: res.status, body: (await res.json()) as any }
  }
  assert.equal((await upload(Buffer.from('<svg/>'))).status, 422)
  const picture = await upload(png)
  assert.equal(picture.status, 201)
  assert.equal((await fetch(base + picture.body.url)).status, 200)
  const original = (await get('/admin/media?search=puppy-cavalier-1'))[0]
  const before = (await get(`/admin/media/${original.id}/usage`)).length
  assert.ok(before > 0)
  assert.equal((await call('DELETE', `/admin/media/${original.id}`, undefined, s)).status, 409)
  assert.equal((await call('POST', `/admin/media/${original.id}/replace`, { withId: picture.body.id }, s)).status, 200)
  assert.equal((await get(`/admin/media/${picture.body.id}/usage`)).length, before)
  assert.equal((await get(`/admin/media/${original.id}/usage`)).length, 0)

  assert.equal((await call('PUT', '/admin/content/social', { draft: { facebook: 'javascript:alert(1)' } }, s)).status, 422)
  assert.equal((await call('PUT', '/admin/content/social', { draft: { facebook: 'https://facebook.com/x' } }, s)).status, 200)
  assert.equal((await call('GET', '/catalog')).body.content.social, undefined)
  assert.equal((await call('POST', '/admin/content/social/publish', {}, s)).status, 200)
  assert.equal((await call('GET', '/catalog')).body.content.social.facebook, 'https://facebook.com/x')

  assert.equal((await call('POST', '/admin/reviews', { productId: item.body.id, customerName: 'Ann', rating: 5, title: 'Good', body: 'Works well' }, s)).status, 201)
  assert.ok((await get('/admin/notifications')).length > 0)
  assert.equal((await call('POST', '/admin/auth/password-reset', { email: 'boss@example.com' })).status, 503)
})

test('every staff route refuses people who are not signed in', async () => {
  for (const path of ['breeds', 'puppies', 'categories', 'products', 'inventory', 'media', 'orders', 'customers', 'reviews', 'content', 'reports/summary', 'notifications', 'contact-messages', 'subscribers', 'enquiries', 'staff', 'activity'])
    assert.equal((await call('GET', `/admin/${path}`)).status, 401, path)
})

test('one visitor cannot flood the forms, and others are unaffected', async () => {
  const send = (ip: string) => fetch(base + '/newsletter/subscriptions', { method: 'POST', headers: { authorization: `Bearer ${'t'.repeat(40)}`, 'content-type': 'application/json', 'x-client-ip': ip }, body: JSON.stringify({ email: 'flood@b.com' }) }).then((r) => r.status)
  for (let i = 0; i < 10; i++) assert.equal(await send('203.0.113.5'), 201)
  assert.equal(await send('203.0.113.5'), 429)
  assert.equal(await send('203.0.113.6'), 201)
})

test('reviews wait for approval, and size deletion is protected', async () => {
  const [product] = await db.query("SELECT p.id FROM products p JOIN product_variants v ON v.product_id = p.id WHERE p.status = 'published' GROUP BY p.id HAVING count(*) > 1 LIMIT 1")
  const review = { productId: product.id, customerName: 'Test Person', rating: 5, title: 'Hidden until approved', body: 'A test review body', status: 'published' }
  assert.equal((await call('POST', '/reviews', review)).status, 201)
  const [row] = await db.query("SELECT status FROM reviews WHERE title = 'Hidden until approved'")
  assert.equal(row.status, 'pending')
  assert.ok(!JSON.stringify((await call('GET', '/catalog')).body).includes('Hidden until approved'))
  const [variant] = await db.query('SELECT id FROM product_variants WHERE product_id = $1 LIMIT 1', [product.id])
  assert.equal((await call('DELETE', `/admin/variants/${variant.id}`)).status, 401)
})
