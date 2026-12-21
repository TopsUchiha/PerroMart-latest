import Link from 'next/link'
import type { ReactNode } from 'react'
import { ChevronRight, Info } from 'lucide-react'
import { cn } from '@/lib/utils'

export function Container({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn('mx-auto w-full max-w-7xl px-4 md:px-8', className)}>{children}</div>
}

export function Breadcrumbs({ items }: { items: { label: string; href?: string }[] }) {
  return (
    <nav aria-label="Breadcrumb">
      <ol className="flex flex-wrap items-center gap-1 text-xs text-muted-foreground">
        <li>
          <Link href="/" className="hover:text-foreground">
            Home
          </Link>
        </li>
        {items.map((item) => (
          <li key={item.label} className="flex items-center gap-1">
            <ChevronRight className="size-3" aria-hidden />
            {item.href ? (
              <Link href={item.href} className="hover:text-foreground">
                {item.label}
              </Link>
            ) : (
              <span aria-current="page" className="text-foreground">
                {item.label}
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  )
}

export function PageHeader({
  eyebrow,
  title,
  description,
  breadcrumbs,
  children,
}: {
  eyebrow?: string
  title: string
  description?: string
  breadcrumbs?: { label: string; href?: string }[]
  children?: ReactNode
}) {
  return (
    <section className="border-b border-border bg-card">
      <Container className="flex flex-col gap-5 py-12 md:py-16">
        {breadcrumbs && <Breadcrumbs items={breadcrumbs} />}
        {eyebrow && <p className="text-xs uppercase tracking-[0.25em] text-primary">{eyebrow}</p>}
        <h1 className="max-w-3xl text-balance font-serif text-4xl font-medium leading-tight md:text-6xl">{title}</h1>
        {description && <p className="max-w-2xl text-pretty leading-relaxed text-muted-foreground">{description}</p>}
        {children}
      </Container>
    </section>
  )
}

export function SectionHeading({ eyebrow, title, description, action, className }: { eyebrow?: string; title: string; description?: string; action?: ReactNode; className?: string }) {
  return (
    <div className={cn('flex flex-col gap-4 md:flex-row md:items-end md:justify-between', className)}>
      <div className="flex max-w-2xl flex-col gap-3">
        {eyebrow && <p className="text-xs uppercase tracking-[0.25em] text-primary">{eyebrow}</p>}
        <h2 className="text-balance font-serif text-3xl font-medium leading-tight md:text-5xl">{title}</h2>
        {description && <p className="text-pretty leading-relaxed text-muted-foreground">{description}</p>}
      </div>
      {action}
    </div>
  )
}

export function Notice({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div role="note" className={cn('flex items-start gap-3 rounded-md border border-border bg-muted px-4 py-3 text-sm leading-relaxed text-muted-foreground', className)}>
      <Info className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
      <div>{children}</div>
    </div>
  )
}

export function EmptyState({ title, description, action }: { title: string; description: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-4 rounded-md border border-dashed border-border px-6 py-16 text-center">
      <h2 className="font-serif text-3xl">{title}</h2>
      <p className="max-w-md text-sm leading-relaxed text-muted-foreground">{description}</p>
      {action}
    </div>
  )
}

export const linkButton = {
  primary:
    'inline-flex h-12 items-center justify-center gap-2 rounded-md bg-primary px-7 text-sm font-medium tracking-wide text-primary-foreground transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:opacity-60',
  outline:
    'inline-flex h-12 items-center justify-center gap-2 rounded-md border border-foreground/25 bg-transparent px-7 text-sm font-medium tracking-wide text-foreground transition-colors hover:bg-foreground hover:text-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:opacity-60',
  text: 'inline-flex items-center gap-2 text-sm font-medium text-foreground underline decoration-primary/50 underline-offset-4 transition-colors hover:decoration-primary',
}
