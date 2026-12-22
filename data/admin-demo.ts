import { deliveryPriceFor } from '@/lib/cart'
import type { Customer, Order, PuppyEnquiry, Role } from '@/types'

export const roles: Role[] = [
  { id: 'role_super', name: 'super_admin', label: 'Super Administrator', description: 'Full access to every area, including roles and permissions.', permissions: ['puppies:manage', 'breeds:manage', 'products:manage', 'orders:view', 'orders:manage', 'customers:view', 'customers:manage', 'enquiries:view', 'roles:manage', 'reports:view', 'enquiries:manage', 'reviews:manage', 'content:manage', 'media:manage', 'settings:manage', 'activity:view'] },
  { id: 'role_store', name: 'store_manager', label: 'Store Manager', description: 'Manages catalogue, puppies, orders and customers.', permissions: ['puppies:manage', 'breeds:manage', 'products:manage', 'orders:view', 'orders:manage', 'customers:view', 'enquiries:view', 'reports:view', 'enquiries:manage', 'reviews:manage', 'content:manage', 'media:manage', 'activity:view'] },
  { id: 'role_product', name: 'product_manager', label: 'Product Manager', description: 'Manages products, categories, stock and variations.', permissions: ['products:manage', 'reports:view', 'media:manage'] },
  { id: 'role_order', name: 'order_manager', label: 'Order Manager', description: 'Processes and updates orders and deliveries.', permissions: ['orders:view', 'orders:manage', 'customers:view'] },
  { id: 'role_support', name: 'customer_support', label: 'Customer Support', description: 'Views orders, customers and puppy enquiries.', permissions: ['orders:view', 'customers:view', 'enquiries:view', 'enquiries:manage', 'reviews:manage'] },
]

const addr = (name: string, city: string) => ({ id: `a_${name}`, fullName: name, line1: '[Demo address]', city, postcode: '00000', country: 'United States' })

export const demoCustomers: Customer[] = [
  { id: 'cus_1', email: 'customer.one@example.com', firstName: 'Demo', lastName: 'Customer One', status: 'active', addresses: [addr('Demo Customer One', 'Columbus')], orderCount: 2, createdAt: '2026-08-02' },
  { id: 'cus_2', email: 'customer.two@example.com', firstName: 'Demo', lastName: 'Customer Two', status: 'active', addresses: [addr('Demo Customer Two', 'Cleveland')], orderCount: 1, createdAt: '2026-09-14' },
  { id: 'cus_3', email: 'customer.three@example.com', firstName: 'Demo', lastName: 'Customer Three', status: 'pending_verification', addresses: [], orderCount: 0, createdAt: '2026-12-01' },
  { id: 'cus_4', email: 'customer.four@example.com', firstName: 'Demo', lastName: 'Customer Four', status: 'suspended', addresses: [addr('Demo Customer Four', 'Cincinnati')], orderCount: 1, createdAt: '2026-06-20' },
]

function order(n: number, c: Customer, status: Order['status'], pay: Order['payment']['status'], items: Order['items'], date: string): Order {
  const subtotal = items.reduce((s, i) => s + i.unitPrice * i.quantity, 0)
  const deliveryCost = deliveryPriceFor('standard', subtotal)
  return {
    id: `ord_${n}`,
    reference: `DEMO-${1000 + n}`,
    customerId: c.id,
    customerName: `${c.firstName} ${c.lastName}`,
    customerEmail: c.email,
    items,
    subtotal,
    deliveryCost,
    total: subtotal + deliveryCost,
    status,
    payment: { id: `pay_${n}`, orderId: `ord_${n}`, provider: '[Payment provider]', status: pay, amount: subtotal + deliveryCost, currency: 'USD', updatedAt: date },
    deliveryMethod: subtotal >= 50 ? 'Standard (free)' : 'Standard',
    shippingAddress: c.addresses[0] ?? addr('Unknown', '-'),
    createdAt: date,
  }
}

const item = (id: string, name: string, variant: string, price: number, qty: number, image: string) => ({ id: `oi_${id}`, productId: id, variantId: `${id}_v`, name, variantLabel: variant, unitPrice: price, quantity: qty, image })

export const demoOrders: Order[] = [
  order(1, demoCustomers[0], 'processing', 'paid', [item('prod_harness', 'Sage Padded Harness', 'XS', 38, 1, '/images/prod-harness.png'), item('prod_brush', 'Beech Pin Brush & Comb Set', 'Standard set', 32, 1, '/images/prod-brush.png')], '2026-12-18'),
  order(2, demoCustomers[1], 'pending', 'awaiting', [item('prod_rope', 'Cotton Rope & Wool Ball Set', 'Two-piece set', 16, 2, '/images/cat-toys.png')], '2026-12-17'),
  order(3, demoCustomers[0], 'shipped', 'paid', [item('prod_bed', 'Bouclé Round Bed', 'Small', 85, 1, '/images/cat-beds.png')], '2026-12-12'),
  order(4, demoCustomers[3], 'cancelled', 'refunded', [item('prod_bowl', 'Stoneware Bowl', 'Medium', 26, 2, '/images/prod-bowl.png')], '2026-12-05'),
  order(5, demoCustomers[1], 'delivered', 'paid', [item('prod_blanket', 'Herringbone Wool Blanket', 'Large', 65, 1, '/images/prod-blanket.png')], '2026-11-28'),
]

export const demoEnquiries: PuppyEnquiry[] = [
  { id: 'enq_1', puppyId: 'pup_001', name: 'Demo Enquirer A', email: 'enquirer.a@example.com', phone: '(555) 010-0001', message: 'Demonstration enquiry about Bramble.', status: 'new', createdAt: '2026-12-19' },
  { id: 'enq_2', puppyId: 'pup_004', name: 'Demo Enquirer B', email: 'enquirer.b@example.com', phone: '(555) 010-0002', message: 'Demonstration enquiry about Mochi.', status: 'in_progress', createdAt: '2026-12-16' },
  { id: 'enq_3', puppyId: 'pup_003', name: 'Demo Enquirer C', email: 'enquirer.c@example.com', phone: '(555) 010-0003', message: 'Demonstration enquiry about Clementine.', status: 'closed', createdAt: '2026-12-02' },
]

export const demoMonthlySales = [
  { month: 'Jul', total: 1240 },
  { month: 'Aug', total: 1610 },
  { month: 'Sep', total: 1390 },
  { month: 'Oct', total: 2050 },
  { month: 'Nov', total: 2380 },
  { month: 'Dec', total: 1920 },
]
