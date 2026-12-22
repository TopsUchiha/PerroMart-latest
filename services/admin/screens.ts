import 'server-only'
import { siteConfig } from '@/data/site'
import { roles } from '@/data/admin-demo'
import { adminApi } from '@/services/admin/api'

export interface Input { name: string; label: string; type?: string; value?: string; required?: boolean; options?: string[][] }
interface Row { id: string; title: string; info?: string; fields?: Input[]; remove?: 'breeds' | 'categories' }
interface Screen { create?: Input[]; rows: Row[] }

const list = (values: string[]) => values.map((v) => [v, v.replace('_', ' ')])
const when = (value: string) => new Date(value).toLocaleString('en-US', { timeZone: 'America/New_York', dateStyle: 'medium', timeStyle: 'short' }) + ' (Ohio time)'
const money = (cents: number) => `$${(cents / 100).toFixed(2)}`
const select = (name: string, label: string, options: string[][], value?: string): Input => ({ name, label, options, value })
const field = (name: string, label: string, value?: string, more: Partial<Input> = {}): Input => ({ name, label, value, ...more })

const breed = (b: any = {}) => [field('name', 'Name', b.name, { required: true }), field('tagline', 'Tagline', b.tagline), field('summary', 'Short summary', b.summary), field('description', 'Description', b.description?.join('\n\n'), { type: 'textarea' }), field('coat', 'Coat', b.coat), field('photo', 'Picture', undefined, { type: 'file' })]
const category = (c: any = {}) => [field('name', 'Name', c.name, { required: true }), field('description', 'Description', c.description), field('photo', 'Picture', undefined, { type: 'file' })]
const role = (value?: string) => select('role', 'Role', roles.map((r) => [r.name, r.label]), value)

export async function loadScreen(slug: string): Promise<Screen | null> {
  switch (slug) {
    case 'settings': {
      const saved = (await adminApi<any[]>('/content')).find((c) => c.key === 'store')?.published
      const v = { ...siteConfig.contact, ...Object.fromEntries(siteConfig.social.map((s) => [s.label.toLowerCase(), s.url])), ...saved }
      return { rows: [{ id: 'store', title: 'Edit phone, email, address and social links', fields: [field('email', 'Email', v.email, { type: 'email', required: true }), field('phone', 'Phone', v.phone, { required: true }), field('address', 'Address', v.address, { required: true }), ...siteConfig.social.map((s) => field(s.label.toLowerCase(), `${s.label} link (https://…)`, v[s.label.toLowerCase()], { type: 'url' }))] }] }
    }
    case 'account':
      return { rows: [{ id: 'password', title: 'Change your password', fields: [field('currentPassword', 'Current password', undefined, { type: 'password', required: true }), field('newPassword', 'New password (12+ characters, a letter and a number)', undefined, { type: 'password', required: true })] }] }
    case 'breeds':
      return { create: breed(), rows: (await adminApi<any[]>('/breeds')).filter((b) => !b.archived_at).map((b) => ({ id: b.id, title: `Edit: ${b.name}`, fields: breed(b), remove: 'breeds' })) }
    case 'categories':
      return { create: category(), rows: (await adminApi<any[]>('/categories')).map((c) => ({ id: c.id, title: `Edit: ${c.name}`, fields: category(c), remove: 'categories' })) }
    case 'orders': {
      const orders = await Promise.all((await adminApi<any[]>('/orders')).map((o) => adminApi(`/orders/${o.id}`)))
      return { rows: orders.map((o) => ({
        id: o.id,
        title: `${o.reference} · ${o.first_name} ${o.last_name} · ${money(o.total_cents)} · ${o.status} · payment ${o.payment_status}`,
        info: [o.email, Object.values(o.shipping_address).join(', '), ...o.items.map((i: any) => `${i.quantity} × ${i.name} (${i.variant_label})`)].join('\n'),
        fields: [select('status', 'Change status', [['', 'Keep current'], ...list(['confirmed', 'processing', 'shipped', 'delivered', 'cancelled'])]), field('notes', 'Notes', o.notes)],
      })) }
    }
    case 'enquiries': {
      const [enquiries, messages] = await Promise.all([adminApi<any[]>('/enquiries'), adminApi<any[]>('/contact-messages')])
      return { rows: [
        ...enquiries.map((e) => ({ id: e.id, title: `${e.puppy} · ${e.name} · ${e.status} · ${when(e.created_at)}`, info: `Received: ${when(e.created_at)}\nPhone: ${e.phone}\nEmail: ${e.email}\nMessage: ${e.message}`, fields: [select('status', 'Status', list(['new', 'in_progress', 'closed']), e.status), field('notes', 'Notes', e.notes)] })),
        ...messages.map((m) => ({ id: `message-${m.id}`, title: `Message: ${m.subject} · ${m.name}`, info: `Received: ${when(m.created_at)}\nEmail: ${m.email}\nMessage: ${m.message}` })),
      ] }
    }
    case 'customers':
      return { rows: (await adminApi<any[]>('/customers')).map((c) => ({ id: c.id, title: `${c.first_name} ${c.last_name} · ${c.orders} orders · ${c.status}`, info: `${c.email} · ${c.phone}`, fields: [select('status', 'Status', list(['active', 'suspended']), c.status)] })) }
    case 'reviews': {
      const [reviews, products] = await Promise.all([adminApi<any[]>('/reviews'), adminApi<any[]>('/products').catch(() => [])])
      return {
        create: products.length ? [select('productId', 'Product', products.map((p) => [p.id, p.name])), field('customerName', 'Customer name', undefined, { required: true }), select('rating', 'Stars', list(['5', '4', '3', '2', '1'])), field('title', 'Title', undefined, { required: true }), field('body', 'Review', undefined, { type: 'textarea', required: true })] : undefined,
        rows: reviews.map((r) => ({ id: r.id, title: `${r.status === 'pending' ? 'NEEDS APPROVAL · ' : ''}${r.product} · ${r.rating}★ · ${r.customer_name} · ${r.status}`, info: `${r.title}\n${r.body}`, fields: [select('status', 'Visibility', list(['pending', 'published', 'hidden']), r.status)] })),
      }
    }
    case 'staff':
      return {
        create: [field('firstName', 'First name', undefined, { required: true }), field('lastName', 'Last name', undefined, { required: true }), field('email', 'Email', undefined, { type: 'email', required: true }), field('password', 'Password (12+ characters, a letter and a number)', undefined, { type: 'password', required: true }), role('customer_support')],
        rows: (await adminApi<any[]>('/staff')).map((s) => ({ id: s.id, title: `${s.first_name} ${s.last_name} · ${s.email} · ${s.status}`, fields: [role(s.role), select('status', 'Status', list(['active', 'suspended']), s.status)] })),
      }
    case 'activity':
      return { rows: (await adminApi<any[]>('/activity')).map((a, i) => ({ id: String(i), title: `${a.created_at.slice(0, 16).replace('T', ' ')} · ${a.admin_email ?? 'system'} · ${a.action}` })) }
    default:
      return null
  }
}
