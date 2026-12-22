import { Field, input, Notice } from '@/components/admin/fields'
import { RemoveButton } from '@/components/admin/remove-button'
import { AdminPageHeader } from '@/components/admin/page-header'
import { requireAdmin } from '@/lib/admin/session'
import { imageUrl } from '@/services/live-catalog'
import { adminApi } from '@/services/admin/api'
import { saveProduct } from '@/services/admin/catalog'

const area = `${input} h-auto py-2`

export default async function ProductsAdmin({ searchParams }: { searchParams: Promise<{ saved?: string; error?: string }> }) {
  await requireAdmin('products:manage')
  const [products, variants, categories, breeds, note] = await Promise.all([adminApi<any[]>('/products'), adminApi<any[]>('/inventory'), adminApi<any[]>('/categories'), adminApi<any[]>('/breeds').catch(() => []), searchParams])
  const form = (p: any = {}) => {
    const sizes = variants.filter((v) => v.product_id === p.id)
    return (
      <form action={saveProduct} className="mt-4 flex flex-col gap-4">
        <input type="hidden" name="id" value={p.id ?? ''} />
        <Field label="Name"><input name="name" required minLength={2} defaultValue={p.name} className={input} /></Field>
        <Field label="Category"><select name="categoryId" defaultValue={p.category_id} className={input}>{categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></Field>
        <Field label="Short summary"><input name="summary" maxLength={240} defaultValue={p.summary} className={input} /></Field>
        <Field label="Description"><textarea name="description" rows={4} defaultValue={p.description?.join('\n\n')} className={area} /></Field>
        <Field label="Details, one per line (Material: Wool)"><textarea name="specifications" rows={3} defaultValue={p.specifications?.map((s: any) => `${s.label}: ${s.value}`).join('\n')} className={area} /></Field>
        <Field label="What the choices are called (Size, Colour)"><input name="variantLabel" maxLength={40} defaultValue={p.variant_label ?? 'Size'} className={input} /></Field>
        <fieldset className="flex flex-col gap-3">
          <legend className="text-sm font-semibold">Sizes and prices (USD)</legend>
          {[...sizes, {} as any].map((v) => (
            <div key={v.id ?? 'new'} className="grid gap-2 rounded-md border border-border p-3 sm:grid-cols-4">
              <input type="hidden" name="variantId" value={v.id ?? ''} />
              <input type="hidden" name="oldStock" value={v.stock ?? 0} />
              <Field label={v.id ? 'Size name' : 'Add a size: name'}><input name="label" defaultValue={v.label} className={input} /></Field>
              <Field label="Price"><input type="number" name="price" min="0.01" step="0.01" defaultValue={v.id ? v.price_cents / 100 : ''} className={input} /></Field>
              <Field label="Old price (optional)"><input type="number" name="was" min="0" step="0.01" defaultValue={v.compare_at_cents ? v.compare_at_cents / 100 : ''} className={input} /></Field>
              <Field label="Stock"><input type="number" name="stock" min="0" defaultValue={v.stock ?? 0} className={input} /></Field>
              {v.id && sizes.length > 1 && <label className="flex items-center gap-2 text-sm text-destructive"><input type="checkbox" name="remove" value={v.id} />Remove this size</label>}
            </div>
          ))}
        </fieldset>
        <fieldset className="flex flex-col gap-2">
          <legend className="text-sm font-semibold">Pictures (untick to remove)</legend>
          <div className="flex flex-wrap gap-3">
            {p.images?.map((src: string, i: number) => (
              <div key={src} className="flex flex-col gap-1 text-xs">
                <img src={imageUrl(src)} alt="" className="size-24 rounded-md object-cover" />
                <label className="flex gap-1"><input type="checkbox" name="keep" value={src} defaultChecked />Keep</label>
                <label className="flex gap-1"><input type="radio" name="main" value={src} defaultChecked={i === 0} />Main</label>
              </div>
            ))}
          </div>
          <input type="file" name="photos" multiple accept="image/png,image/jpeg,image/webp" aria-label="Add pictures (under 4 MB in total)" className="text-sm" />
        </fieldset>
        {breeds.length > 0 && <fieldset className="flex flex-wrap gap-3 text-sm"><legend className="font-semibold">Suitable for</legend>{breeds.filter((b) => !b.archived_at).map((b) => <label key={b.id} className="flex gap-1"><input type="checkbox" name="breed" value={b.id} defaultChecked={p.suitable_breed_ids?.includes(b.id)} />{b.name}</label>)}</fieldset>}
        <label className="flex gap-2 text-sm"><input type="checkbox" name="featured" defaultChecked={p.featured} />Feature on the home page</label>
        <Field label="Status"><select name="status" defaultValue={p.status ?? 'published'} className={input}><option value="published">Published</option><option value="draft">Draft (hidden)</option></select></Field>
        <button className="h-11 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground">Save product</button>
      </form>
    )
  }
  const box = 'min-w-0 flex-1 rounded-lg border border-border p-4'
  return (
    <>
      <AdminPageHeader title="Products" description="Click a product to change anything about it, then press Save product." />
      <div className="flex flex-col gap-3">
        <Notice {...note} />
        <details className={box}><summary className="cursor-pointer text-sm font-medium">+ Add a product</summary>{form()}</details>
        {products.filter((p) => p.status !== 'archived').map((p) => (
          <div key={p.id} className="flex items-start gap-3">
            <img src={imageUrl(p.images[0] ?? '')} alt="" className="size-14 shrink-0 rounded-md object-cover" />
            <details className={box}>
              <summary className="cursor-pointer text-sm font-medium">Edit: {p.name} · {variants.filter((v) => v.product_id === p.id).map((v) => `${v.label} $${v.price_cents / 100}`).join(', ')}</summary>
              {form(p)}
            </details>
            <RemoveButton kind="products" id={p.id} />
          </div>
        ))}
      </div>
    </>
  )
}
