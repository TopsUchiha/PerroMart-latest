import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { AdminPageHeader } from '@/components/admin/page-header'
import { adminSections } from '@/lib/admin/navigation'
import { requireAdmin } from '@/lib/admin/session'

type Props = { params: Promise<{ section: string }> }
const find = (slug: string) => adminSections.find((s) => s.slug && s.slug === slug)

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: find((await params).section)?.label ?? 'Not found' }
}

/** Holding page for sections not built yet. A dedicated folder for a section takes precedence over this. */
export default async function SectionPage({ params }: Props) {
  const section = find((await params).section)
  if (!section) notFound()
  await requireAdmin(section.permission)
  return (
    <>
      <AdminPageHeader title={section.label} description={section.description} />
      <div className="rounded-lg border border-dashed border-border px-4 py-12 text-center">
        <p className="text-sm font-medium">Not built yet</p>
        <p className="text-sm text-muted-foreground">This screen is planned for Stage {section.stage}.</p>
      </div>
    </>
  )
}
