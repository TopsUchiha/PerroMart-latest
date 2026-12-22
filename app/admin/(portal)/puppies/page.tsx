import { Editor, Field, input, Notice } from '@/components/admin/fields'
import { RemoveButton } from '@/components/admin/remove-button'
import { AdminPageHeader } from '@/components/admin/page-header'
import { requireAdmin } from '@/lib/admin/session'
import { imageUrl } from '@/services/live-catalog'
import { adminApi } from '@/services/admin/api'
import { savePuppy } from '@/services/admin/catalog'

export default async function PuppiesAdmin({ searchParams }: { searchParams: Promise<{ saved?: string; error?: string }> }) {
  await requireAdmin('puppies:manage')
  const [puppies, breeds, note] = await Promise.all([adminApi<any[]>('/puppies'), adminApi<any[]>('/breeds'), searchParams])
  const fields = (p: any = {}) => (
    <>
      <input type="hidden" name="id" value={p.id ?? ''} />
      <Field label="Name"><input name="name" required minLength={2} defaultValue={p.name} className={input} /></Field>
      <Field label="Breed"><select name="breedId" defaultValue={p.breed_id} className={input}>{breeds.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}</select></Field>
      <Field label="Gender"><select name="gender" defaultValue={p.gender} className={input}><option value="male">Male</option><option value="female">Female</option></select></Field>
      <Field label="Date of birth"><input type="date" name="dateOfBirth" required defaultValue={p.date_of_birth?.slice(0, 10)} className={input} /></Field>
      <Field label="Price (USD)"><input type="number" name="price" min="0" step="0.01" defaultValue={p.price_cents != null ? p.price_cents / 100 : ''} className={input} /></Field>
      <Field label="Status"><select name="status" defaultValue={p.status} className={input}><option value="available">Available</option><option value="reserved">Reserved</option><option value="sold">Sold</option></select></Field>
      <Field label="Colour"><input name="colour" maxLength={60} defaultValue={p.colour} className={input} /></Field>
      <Field label="Short summary"><input name="summary" maxLength={240} defaultValue={p.summary} className={input} /></Field>
      <Field label="Description"><textarea name="description" rows={4} defaultValue={p.description?.join('\n\n')} className={`${input} h-auto py-2`} /></Field>
      <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="published" defaultChecked={p.published ?? true} />Show on the website</label>
    </>
  )
  return (
    <>
      <AdminPageHeader title="Puppies" description="Add and edit the puppies shown on your website." />
      <div className="flex flex-col gap-3">
        <Notice {...note} />
        <Editor title="+ Add a puppy" action={savePuppy}>{fields()}</Editor>
        {puppies.filter((p) => !p.archived_at).map((p) => (
          <div key={p.id} className="flex items-start gap-3">
            <img src={imageUrl(p.images[0] ?? '')} alt="" className="size-14 shrink-0 rounded-md object-cover" />
            <div className="min-w-0 flex-1"><Editor title={`Edit: ${p.name} · ${p.status}${p.published ? '' : ' · hidden'}`} action={savePuppy}>{fields(p)}</Editor></div>
            <RemoveButton kind="puppies" id={p.id} />
          </div>
        ))}
      </div>
    </>
  )
}
