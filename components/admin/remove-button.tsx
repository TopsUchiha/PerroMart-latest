import { removeItem } from '@/services/admin/catalog'

/** Two taps, so nothing is removed by accident. */
export function RemoveButton({ kind, id }: { kind: 'puppies' | 'products' | 'media' | 'breeds' | 'categories'; id: string }) {
  return (
    <details>
      <summary className="cursor-pointer text-sm text-destructive">Delete</summary>
      <form action={removeItem} className="mt-2">
        <input type="hidden" name="kind" value={kind} />
        <input type="hidden" name="id" value={id} />
        <button className="h-11 rounded-md border border-destructive px-4 text-sm font-medium text-destructive">Yes, delete</button>
      </form>
    </details>
  )
}
