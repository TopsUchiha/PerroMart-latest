import { AdminShell } from '@/components/admin/shell'
import { adminHref } from '@/lib/admin/config'
import { requireAdmin } from '@/lib/admin/session'
import { searchIndexFor } from '@/services/admin/search'

export default async function PortalLayout({ children }: { children: React.ReactNode }) {
  const role = await requireAdmin()
  return (
    <AdminShell base={adminHref()} roleLabel={role.label} permissions={role.permissions} searchIndex={searchIndexFor(role.permissions)}>
      {children}
    </AdminShell>
  )
}
