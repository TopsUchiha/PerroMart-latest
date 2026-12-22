export const input = 'h-11 w-full rounded-md border border-border bg-background px-3 text-sm'

export function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return <label className="flex flex-col gap-1 text-sm font-medium">{label}{children}</label>
}

export function Notice({ saved, error }: { saved?: string; error?: string }) {
  if (error) return <p role="alert" className="text-sm text-destructive">{error}</p>
  return saved ? <p role="status" className="text-sm">Saved.</p> : null
}

export function Editor({ title, action, children }: { title: string; action: (f: FormData) => Promise<void>; children: React.ReactNode }) {
  return (
    <details className="rounded-lg border border-border p-4">
      <summary className="cursor-pointer text-sm font-medium">{title}</summary>
      <form action={action} className="mt-4 grid gap-3 sm:grid-cols-2">
        {children}
        <Field label="Photo (PNG, JPEG or WebP, under 4 MB)"><input type="file" name="photo" accept="image/png,image/jpeg,image/webp" className="text-sm" /></Field>
        <button className="h-11 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground sm:col-span-2">Save</button>
      </form>
    </details>
  )
}
