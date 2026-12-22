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

async function call(method: string, path: string, body?: unknown, session?: string, auth = `Bearer ${'t'.repeat(40)}`) {
  const res = await fetch(base + path, { method, headers: { authorization: auth, 'content-type': 'application/json', ...(session ? { 'x-admin-session': session } : {}) }, body: body === undefined ? undefined : typeof body === 'string' ? body : JSON.stringify(body) })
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
