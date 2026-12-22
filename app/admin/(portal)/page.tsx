import { AdminPageHeader } from '@/components/admin/page-header'
import { requireAdmin } from '@/lib/admin/session'
import { adminApi } from '@/services/admin/api'

export default async function Overview() {
  const role = await requireAdmin()
  const data = role.permissions.includes('reports:view') ? await adminApi('/reports/summary') : null
  const figures = data ? [['Orders', data.orders], ['Paid sales', `$${(data.paidSalesCents / 100).toFixed(2)}`], ['New enquiries', data.newEnquiries], ['Available puppies', data.availablePuppies], ['Low stock items', data.lowStock], ['Customers', data.customers]] : []
  return (
    <>
      <AdminPageHeader title="Overview" description={`Signed in as ${role.label}.`} />
      <dl className="grid gap-3 sm:grid-cols-3">
        {figures.map(([label, value]) => (
          <div key={label} className="rounded-lg border border-border p-4">
            <dt className="text-sm text-muted-foreground">{label}</dt>
            <dd className="text-2xl font-semibold">{value}</dd>
          </div>
        ))}
      </dl>
    </>
  )
}
