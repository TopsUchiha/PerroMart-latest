import { AdminShell } from '@/components/admin/shell'
import { requireAdmin } from '@/lib/admin/session'
import { searchIndexFor } from '@/services/admin/search'

export default async function PortalLayout({ children }: { children: React.ReactNode }) {
  const role = await requireAdmin()
  return (
    <AdminShell roleLabel={role.label} permissions={role.permissions} searchIndex={searchIndexFor(role.permissions)}>
      {children}
    </AdminShell>
  )
}
