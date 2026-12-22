import type { Metadata } from 'next'
import Link from 'next/link'
import { BarList, ColumnChart } from '@/components/admin/charts'
import { AdminPageHeader } from '@/components/admin/page-header'
import { adminHref } from '@/lib/admin/config'
import { parseRange, presets, shortDay } from '@/lib/admin/date-range'
import { requireAdmin } from '@/lib/admin/session'
import { formatPrice } from '@/lib/format'
import { cn } from '@/lib/utils'
import { dashboardData, LOW_STOCK_AT } from '@/services/admin/dashboard'
import type { Permission } from '@/types'

export const metadata: Metadata = { title: 'Overview' }

function Panel({ title, note, href, children }: { title: string; note?: string; href?: string; children: React.ReactNode }) {
  return (
    <section className="flex min-w-0 flex-col gap-3 rounded-lg border border-border p-4">
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="text-sm font-semibold">{title}{note && <span className="ml-2 font-normal text-muted-foreground">{note}</span>}</h2>
        {href && <Link href={href} className="shrink-0 text-xs underline underline-offset-4">View all</Link>}
      </div>
      {children}
    </section>
  )
}

function Rows({ rows, empty }: { rows: { key: string; title: string; detail: string; value: string }[]; empty: string }) {
  if (rows.length === 0) return <p className="py-6 text-center text-sm text-muted-foreground">{empty}</p>
  return (
    <ul className="flex flex-col divide-y divide-border">
      {rows.map((r) => (
        <li key={r.key} className="flex items-center justify-between gap-3 py-2 text-sm">
          <span className="min-w-0">
            <span className="block truncate">{r.title}</span>
            <span className="block truncate text-xs text-muted-foreground">{r.detail}</span>
          </span>
          <span className="shrink-0 text-right tabular-nums">{r.value}</span>
        </li>
      ))}
    </ul>
  )
}

export default async function OverviewPage({ searchParams }: { searchParams: Promise<{ range?: string; from?: string; to?: string }> }) {
  const role = await requireAdmin()
  const can = (p: Permission) => role.permissions.includes(p)
  const range = parseRange(await searchParams)
  const d = dashboardData(range)
  const base = adminHref()
  const period = range.from === range.to ? shortDay(range.from) : `${shortDay(range.from)} – ${shortDay(range.to)}`
  const [available, reserved, sold] = d.puppies

  // Each figure appears only for roles allowed to see the records behind it.
  const stats = [
    can('reports:view') && { label: 'Total revenue', value: formatPrice(d.revenue.total) },
    can('reports:view') && { label: 'This month', value: formatPrice(d.revenue.month) },
    can('reports:view') && { label: 'This week', value: formatPrice(d.revenue.week) },
    can('orders:view') && { label: 'Total orders', value: d.orders.total },
    can('orders:view') && { label: 'Pending orders', value: d.orders.pending },
    can('orders:view') && { label: 'Completed orders', value: d.orders.completed },
    can('customers:view') && { label: 'Total customers', value: d.customers.total },
    can('customers:view') && { label: 'New customers', value: d.customers.fresh, note: 'selected dates' },
    can('puppies:manage') && { label: 'Available puppies', value: available.value },
    can('puppies:manage') && { label: 'Reserved puppies', value: reserved.value },
    can('puppies:manage') && { label: 'Sold puppies', value: sold.value },
    can('products:manage') && { label: 'Active products', value: d.products.active },
    can('products:manage') && { label: 'Low-stock products', value: d.products.lowStock },
    can('enquiries:view') && { label: 'New enquiries', value: d.newEnquiries },
  ].filter((s) => s !== false)

  return (
    <div className="flex flex-col gap-4">
      <AdminPageHeader title="Overview" description={`Sample data for ${role.label}. These are not real sales or customers.`} />

      <div className="flex flex-col gap-3 xl:flex-row xl:items-end xl:justify-between">
        <nav aria-label="Date range" className="flex flex-wrap gap-1">
          {presets.map((p) => (
            <Link key={p.key} href={`${base}?range=${p.key}`} aria-current={range.key === p.key ? 'true' : undefined} className={cn('inline-flex h-9 items-center rounded-md border border-input px-3 text-sm', range.key === p.key && 'border-primary bg-primary text-primary-foreground')}>
              {p.label}
            </Link>
          ))}
        </nav>
        <form className="flex flex-wrap items-end gap-2" key={`${range.from}-${range.to}`}>
          {(['from', 'to'] as const).map((n) => (
            <label key={n} className="flex min-w-0 flex-1 flex-col gap-1 text-xs text-muted-foreground sm:flex-none">
              {n === 'from' ? 'From' : 'To'}
              <input type="date" name={n} required defaultValue={range[n]} className="h-9 w-full min-w-0 rounded-md border border-input bg-background px-2 text-sm text-foreground" />
            </label>
          ))}
          <button type="submit" className="h-9 rounded-md border border-input px-3 text-sm hover:bg-muted">Apply</button>
        </form>
      </div>

      <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-border bg-border md:grid-cols-4 2xl:grid-cols-7">
        {stats.map((s) => (
          <div key={s.label} className="min-w-0 bg-background p-3">
            <dt className="text-xs text-muted-foreground">{s.label}</dt>
            <dd className="truncate text-xl font-semibold">{s.value}</dd>
            {'note' in s && <dd className="text-xs text-muted-foreground">{s.note}</dd>}
          </div>
        ))}
        {/* Fill the last row so the divider colour does not show as a block. */}
        {Array.from({ length: (2 - (stats.length % 2)) % 2 }, (_, i) => <div key={i} className="bg-background md:hidden" />)}
        {Array.from({ length: (4 - (stats.length % 4)) % 4 }, (_, i) => <div key={i} className="hidden bg-background md:block 2xl:hidden" />)}
        {Array.from({ length: (7 - (stats.length % 7)) % 7 }, (_, i) => <div key={i} className="hidden bg-background 2xl:block" />)}
      </dl>

      <div className="grid grid-cols-[minmax(0,1fr)] gap-4 lg:grid-cols-2">
        {can('reports:view') && (
          <Panel title="Revenue over time" note={`${formatPrice(d.revenue.period)} · ${period}`}>
            <ColumnChart title={`Paid revenue per ${d.unit}`} data={d.revenueSeries} format={formatPrice} />
          </Panel>
        )}
        {can('orders:view') && (
          <>
            <Panel title="Orders over time" note={`${d.orders.period} · ${period}`}>
              <ColumnChart title={`Orders per ${d.unit}`} data={d.orderSeries} />
            </Panel>
            <Panel title="Order status" note={period}>
              <BarList data={d.orderStatus} />
            </Panel>
          </>
        )}
        {(can('reports:view') || can('products:manage')) && (
          <Panel title="Best-selling products" note={period}>
            <BarList data={d.productSales.slice(0, 5).map((p) => ({ label: `${p.name} (${p.units} sold)`, value: p.sales }))} format={formatPrice} />
          </Panel>
        )}
        {can('enquiries:view') && (
          <Panel title="Puppy enquiries" note={`${d.enquiriesInPeriod} · ${period}`}>
            <ColumnChart title={`Enquiries per ${d.unit}`} data={d.enquirySeries} />
          </Panel>
        )}
        {can('puppies:manage') && (
          <Panel title="Puppy availability" note="now">
            <BarList data={d.puppies} />
          </Panel>
        )}
        {can('orders:view') && (
          <Panel title="Recent orders" href={`${base}/orders`}>
            <Rows empty="No orders yet." rows={d.recentOrders.map((o) => ({ key: o.id, title: `${o.reference} · ${o.customerName}`, detail: `${shortDay(o.createdAt)} · ${o.status} · payment ${o.payment.status}`, value: formatPrice(o.total) }))} />
          </Panel>
        )}
        {can('enquiries:view') && (
          <Panel title="Recent enquiries" href={`${base}/enquiries`}>
            <Rows empty="No enquiries yet." rows={d.recentEnquiries.map((e) => ({ key: e.id, title: `${e.name} · ${e.puppy}`, detail: shortDay(e.createdAt), value: e.status.replace('_', ' ') }))} />
          </Panel>
        )}
        {can('products:manage') && (
          <Panel title="Low stock" note={`${LOW_STOCK_AT} or fewer`} href={`${base}/products`}>
            <Rows empty="Stock levels are fine." rows={d.lowStock.map((v) => ({ key: v.sku, title: v.name, detail: `${v.variant} · ${v.sku}`, value: v.stock === 0 ? 'Out of stock' : `${v.stock} left` }))} />
          </Panel>
        )}
        {can('customers:view') && (
          <Panel title="Latest registrations" href={`${base}/customers`}>
            <Rows empty="No customers yet." rows={d.latestCustomers.map((c) => ({ key: c.id, title: `${c.firstName} ${c.lastName}`, detail: c.email, value: shortDay(c.createdAt) }))} />
          </Panel>
        )}
        {can('activity:view') && (
          <Panel title="Recent admin activity">
            <Rows empty="Activity is recorded once the backend is connected." rows={[]} />
          </Panel>
        )}
      </div>
    </div>
  )
}
