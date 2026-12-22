export function AdminPageHeader({ title, description }: { title: string; description: string }) {
  return (
    <header className="flex flex-col gap-1 pb-5">
      <h1 className="text-xl font-semibold tracking-tight">{title}</h1>
      <p className="text-sm text-muted-foreground">{description}</p>
    </header>
  )
}
