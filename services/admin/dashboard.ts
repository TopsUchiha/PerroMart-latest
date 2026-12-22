import 'server-only'
import { demoCustomers, demoEnquiries, demoOrders } from '@/data/admin-demo'
import { buckets, inRange, today, weekStart, type DateRange } from '@/lib/admin/date-range'
import { catalog } from '@/services/catalog'
import type { Order } from '@/types'

/** No per-product setting exists yet, so one threshold applies to every variant. */
export const LOW_STOCK_AT = 5

const earned = (o: Order) => o.payment.status === 'paid' && o.status !== 'cancelled'
const sum = (orders: Order[]) => orders.filter(earned).reduce((s, o) => s + o.total, 0)
const newestFirst = <T extends { createdAt: string }>(list: T[]) => [...list].sort((a, b) => b.createdAt.localeCompare(a.createdAt))

/** Every figure is calculated from the sample records. Swap this for a backend call later. */
export function dashboardData(range: DateRange) {
  const now = today()
  const orders = demoOrders.filter((o) => inRange(o.createdAt, range))
  const enquiries = demoEnquiries.filter((e) => inRange(e.createdAt, range))
  const { unit, keyOf, points } = buckets(range)
  const series = <T extends { createdAt: string }>(list: T[], value: (items: T[]) => number) =>
    points.map((p) => ({ label: p.label, value: value(list.filter((i) => keyOf(i.createdAt.slice(0, 10)) === p.key)) }))

  const products = new Map<string, { name: string; units: number; sales: number }>()
  for (const item of orders.filter(earned).flatMap((o) => o.items)) {
    const row = products.get(item.productId) ?? { name: item.name, units: 0, sales: 0 }
    row.units += item.quantity
    row.sales += item.quantity * item.unitPrice
    products.set(item.productId, row)
  }

  const puppies = catalog.puppies()
  const variants = catalog.products().flatMap((p) => p.variants.map((v) => ({ sku: v.sku, name: p.name, variant: v.label, stock: v.stock })))
  const lowStock = variants.filter((v) => v.stock <= LOW_STOCK_AT).sort((a, b) => a.stock - b.stock)

  return {
    unit,
    revenue: {
      total: sum(demoOrders),
      month: sum(demoOrders.filter((o) => o.createdAt.slice(0, 7) === now.slice(0, 7) && o.createdAt <= now)),
      week: sum(demoOrders.filter((o) => o.createdAt >= weekStart(now) && o.createdAt <= now)),
      period: sum(orders),
    },
    orders: {
      total: demoOrders.length,
      period: orders.length,
      pending: demoOrders.filter((o) => o.status === 'pending').length,
      completed: demoOrders.filter((o) => o.status === 'delivered').length,
    },
    customers: { total: demoCustomers.length, fresh: demoCustomers.filter((c) => inRange(c.createdAt, range)).length },
    puppies: (['available', 'reserved', 'sold'] as const).map((status) => ({ label: status[0].toUpperCase() + status.slice(1), value: puppies.filter((p) => p.status === status).length })),
    products: { active: catalog.products().length, lowStock: new Set(lowStock.map((v) => v.name)).size },
    newEnquiries: demoEnquiries.filter((e) => e.status === 'new').length,
    revenueSeries: series(demoOrders, sum),
    orderSeries: series(demoOrders, (l) => l.length),
    enquirySeries: series(demoEnquiries, (l) => l.length),
    enquiriesInPeriod: enquiries.length,
    orderStatus: (['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'] as const).map((status) => ({ label: status[0].toUpperCase() + status.slice(1), value: orders.filter((o) => o.status === status).length })),
    productSales: [...products.values()].sort((a, b) => b.sales - a.sales),
    recentOrders: newestFirst(demoOrders).slice(0, 5),
    recentEnquiries: newestFirst(demoEnquiries).slice(0, 5).map((e) => ({ ...e, puppy: puppies.find((p) => p.id === e.puppyId)?.name ?? 'Unknown' })),
    lowStock: lowStock.slice(0, 6),
    latestCustomers: newestFirst(demoCustomers).slice(0, 4),
  }
}
