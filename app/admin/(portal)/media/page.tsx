import { input, Notice } from '@/components/admin/fields'
import { AdminPageHeader } from '@/components/admin/page-header'
import { RemoveButton } from '@/components/admin/remove-button'
import { requireAdmin } from '@/lib/admin/session'
import { adminApi } from '@/services/admin/api'
import { uploadPicture } from '@/services/admin/catalog'
import { imageUrl } from '@/services/live-catalog'

function Upload({ label, replaceId }: { label: string; replaceId?: string }) {
  return (
    <form action={uploadPicture} className="flex flex-col gap-2">
      <input type="hidden" name="replaceId" value={replaceId ?? ''} />
      <input type="file" name="photo" required accept="image/png,image/jpeg,image/webp" aria-label="Choose a picture" className="w-full text-sm" />
      <button className={`${input} font-medium`}>{label}</button>
    </form>
  )
}

export default async function MediaAdmin({ searchParams }: { searchParams: Promise<{ saved?: string; error?: string }> }) {
  await requireAdmin('media:manage')
  const [pictures, note] = await Promise.all([adminApi<any[]>('/media'), searchParams])
  return (
    <>
      <AdminPageHeader title="Media Library" description="Your picture store. Uploading only saves a picture here. To show it, use Replace on the picture you want to swap out." />
      <div className="flex flex-col gap-4">
        <Notice {...note} />
        <div className="max-w-sm"><Upload label="Upload a new picture" /></div>
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {pictures.map((m) => (
            <li key={m.id} className="flex flex-col gap-2 rounded-lg border border-border p-3">
              <img src={imageUrl(m.url)} alt={m.alt} loading="lazy" className="aspect-square w-full rounded-md object-cover" />
              <p className="break-all text-xs text-muted-foreground">{m.url.split('/').pop()}</p>
              <Upload label="Replace" replaceId={m.id} />
              <RemoveButton kind="media" id={m.id} />
            </li>
          ))}
        </ul>
      </div>
    </>
  )
}
