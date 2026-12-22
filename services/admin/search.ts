import 'server-only'
import { demoCustomers, demoEnquiries, demoOrders } from '@/data/admin-demo'
import { sectionHref, sectionsFor } from '@/lib/admin/navigation'
import { catalog } from '@/services/catalog'
import type { Permission } from '@/types'

export interface SearchEntry {
  type: string
  label: string
  detail: string
  href: string
}

/** Only records the role may see are ever sent to the browser. */
export function searchIndexFor(permissions: Permission[]): SearchEntry[] {
  const can = (p: Permission) => permissions.includes(p)
  return [
    ...sectionsFor(permissions).map((s) => ({ type: 'Page', label: s.label, detail: s.description, href: sectionHref(s.slug) })),
    ...(can('puppies:manage') ? catalog.puppies().map((p) => ({ type: 'Puppy', label: p.name, detail: p.colour, href: '/admin/puppies' })) : []),
    ...(can('products:manage') ? catalog.products().map((p) => ({ type: 'Product', label: p.name, detail: p.variants.map((v) => v.sku).join(', '), href: '/admin/products' })) : []),
    ...(can('orders:view') ? demoOrders.map((o) => ({ type: 'Order', label: o.reference, detail: o.customerName, href: '/admin/orders' })) : []),
    ...(can('customers:view') ? demoCustomers.map((c) => ({ type: 'Customer', label: `${c.firstName} ${c.lastName}`, detail: c.email, href: '/admin/customers' })) : []),
    ...(can('enquiries:view') ? demoEnquiries.map((e) => ({ type: 'Enquiry', label: e.name, detail: e.email, href: '/admin/enquiries' })) : []),
  ]
}
