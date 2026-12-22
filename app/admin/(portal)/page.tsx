import Link from 'next/link'
import { AdminPageHeader } from '@/components/admin/page-header'
import { sectionHref, sectionsFor } from '@/lib/admin/navigation'
import { requireAdmin } from '@/lib/admin/session'

export default async function OverviewPage() {
  const role = await requireAdmin()
  return (
    <>
      <AdminPageHeader title="Overview" description={`Signed in to the demo as ${role.label}. Business figures arrive in Stage 3.`} />
      <ul className="grid gap-px overflow-hidden rounded-lg border border-border bg-border sm:grid-cols-2 xl:grid-cols-3">
        {sectionsFor(role.permissions).filter((s) => s.group && s.slug).map((s) => (
          <li key={s.slug} className="bg-background">
            <Link href={sectionHref(s.slug)} className="flex h-full flex-col gap-1 p-4 hover:bg-muted">
              <span className="text-sm font-medium">{s.label}</span>
              <span className="text-sm text-muted-foreground">{s.description}</span>
            </Link>
          </li>
        ))}
        {/* Fills trailing grid cells so the divider colour does not show through. */}
        <li aria-hidden className="hidden bg-background sm:block" />
        <li aria-hidden className="hidden bg-background xl:block" />
      </ul>
    </>
  )
}
