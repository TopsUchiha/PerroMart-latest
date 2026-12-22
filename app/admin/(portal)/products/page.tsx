import { Editor, Field, input, Notice } from '@/components/admin/fields'
import { RemoveButton } from '@/components/admin/remove-button'
import { AdminPageHeader } from '@/components/admin/page-header'
import { requireAdmin } from '@/lib/admin/session'
import { imageUrl } from '@/services/live-catalog'
import { adminApi } from '@/services/admin/api'
import { saveOption, saveProduct } from '@/services/admin/catalog'

export default async function ProductsAdmin({ searchParams }: { searchParams: Promise<{ saved?: string; error?: string }> }) {
  await requireAdmin('products:manage')
  const [products, variants, categories, note] = await Promise.all([adminApi<any[]>('/products'), adminApi<any[]>('/inventory'), adminApi<any[]>('/categories'), searchParams])
  const fields = (p: any = {}, v: any = {}) => (
    <>
      <input type="hidden" name="id" value={p.id ?? ''} />
      <input type="hidden" name="variantId" value={v.id ?? ''} />
      <input type="hidden" name="oldStock" value={v.stock ?? 0} />
      <Field label="Name"><input name="name" required minLength={2} defaultValue={p.name} className={input} /></Field>
      <Field label="Category"><select name="categoryId" defaultValue={p.category_id} className={input}>{categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></Field>
      <Field label={v.label ? `Price (USD), ${v.label}` : 'Price (USD)'}><input type="number" name="price" required min="0.01" step="0.01" defaultValue={v.price_cents ? v.price_cents / 100 : ''} className={input} /></Field>
      <Field label="Stock"><input type="number" name="stock" required min="0" defaultValue={v.stock ?? 0} className={input} /></Field>
      <Field label="Short summary"><input name="summary" maxLength={240} defaultValue={p.summary} className={input} /></Field>
      <Field label="Description"><textarea name="description" rows={4} defaultValue={p.description?.join('\n\n')} className={`${input} h-auto py-2`} /></Field>
      <Field label="Status"><select name="status" defaultValue={p.status ?? 'published'} className={input}><option value="published">Published</option><option value="draft">Draft</option></select></Field>
    </>
  )
  return (
    <>
      <AdminPageHeader title="Products" description="Add and edit the products in your shop. Editing changes the first option’s price and stock." />
      <div className="flex flex-col gap-3">
        <Notice {...note} />
        <Editor title="+ Add a product" action={saveProduct}>{fields()}</Editor>
        {products.filter((p) => p.status !== 'archived').map((p) => (
          <div key={p.id} className="flex items-start gap-3">
            <img src={imageUrl(p.images[0] ?? '')} alt="" className="size-14 shrink-0 rounded-md object-cover" />
            <div className="min-w-0 flex-1"><Editor title={`Edit: ${p.name} · ${p.status}`} action={saveProduct}>{fields(p, variants.find((v) => v.product_id === p.id))}</Editor>
              {variants.filter((v) => v.product_id === p.id).slice(1).map((v) => (
                <form key={v.id} action={saveOption} className="mt-2 flex flex-wrap items-end gap-2">
                  <input type="hidden" name="variantId" value={v.id} />
                  <input type="hidden" name="oldStock" value={v.stock} />
                  <Field label={`${v.label} price`}><input type="number" name="price" required min="0.01" step="0.01" defaultValue={v.price_cents / 100} className={input} /></Field>
                  <Field label="Stock"><input type="number" name="stock" required min="0" defaultValue={v.stock} className={input} /></Field>
                  <button className="h-11 rounded-md border border-border px-4 text-sm">Save</button>
                </form>
              ))}
            </div>
            <RemoveButton kind="products" id={p.id} />
          </div>
        ))}
      </div>
    </>
  )
}
