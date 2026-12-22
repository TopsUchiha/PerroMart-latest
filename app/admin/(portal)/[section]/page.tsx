import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { Field, input, Notice } from '@/components/admin/fields'
import { AdminPageHeader } from '@/components/admin/page-header'
import { RemoveButton } from '@/components/admin/remove-button'
import { adminSections } from '@/lib/admin/navigation'
import { requireAdmin } from '@/lib/admin/session'
import { saveRecord } from '@/services/admin/records'
import { loadScreen, type Input } from '@/services/admin/screens'

type Props = { params: Promise<{ section: string }>; searchParams: Promise<{ saved?: string; error?: string }> }
const find = (slug: string) => adminSections.find((s) => s.slug && s.slug === slug)

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: find((await params).section)?.label ?? 'Not found' }
}

function Control({ f }: { f: Input }) {
  const common = { name: f.name, required: f.required, defaultValue: f.value ?? undefined, className: input }
  if (f.options) return <select {...common}>{f.options.map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select>
  if (f.type === 'textarea') return <textarea {...common} rows={4} className={`${input} h-auto py-2`} />
  if (f.type === 'file') return <input type="file" name={f.name} accept="image/png,image/jpeg,image/webp" className="text-sm" />
  return <input {...common} type={f.type ?? 'text'} />
}

function Form({ section, id, fields }: { section: string; id?: string; fields: Input[] }) {
  return (
    <form action={saveRecord} className="mt-3 grid gap-3 sm:grid-cols-2">
      <input type="hidden" name="section" value={section} />
      <input type="hidden" name="id" value={id ?? ''} />
      {fields.map((f) => <Field key={f.name} label={f.label}><Control f={f} /></Field>)}
      <button className="h-11 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground sm:col-span-2">Save</button>
    </form>
  )
}

export default async function SectionPage({ params, searchParams }: Props) {
  const section = find((await params).section)
  if (!section) notFound()
  await requireAdmin(section.permission)
  const screen = await loadScreen(section.slug)
  return (
    <>
      <AdminPageHeader title={section.label} description={section.description} />
      <div className="flex flex-col gap-3">
        <Notice {...await searchParams} />
        {!screen && <p className="text-sm text-muted-foreground">This screen is not built yet.</p>}
        {screen?.create && (
          <details className="rounded-lg border border-border p-4">
            <summary className="cursor-pointer text-sm font-medium">+ Add new</summary>
            <Form section={section.slug} fields={screen.create} />
          </details>
        )}
        {screen && !screen.rows.length && <p className="text-sm text-muted-foreground">Nothing here yet.</p>}
        {screen?.rows.map((r) => (
          <details key={r.id} className="rounded-lg border border-border p-4">
            <summary className="cursor-pointer break-words text-sm font-medium">{r.title}</summary>
            {r.info && <p className="mt-3 whitespace-pre-wrap break-words text-sm">{r.info}</p>}
            {r.fields && <Form section={section.slug} id={r.id} fields={r.fields} />}
            {r.remove && <div className="mt-3"><RemoveButton kind={r.remove} id={r.id} /></div>}
          </details>
        ))}
      </div>
    </>
  )
}
