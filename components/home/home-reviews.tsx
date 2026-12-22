import { ReviewForm } from '@/components/forms/review-form'
import { Container, SectionHeading } from '@/components/shared/page-parts'
import { catalog } from '@/services/catalog'

export function HomeReviews({ status }: { status?: string }) {
  const products = catalog.products()
  const latest = products.flatMap((p) => p.reviews.map((r) => ({ ...r, product: p.name }))).sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 6)
  return (
    <section id="reviews" className="scroll-mt-28 py-20">
      <Container className="flex flex-col gap-10">
        <SectionHeading eyebrow="Reviews" title="What customers say" />
        {latest.length > 0 && (
          <ul className="grid gap-6 md:grid-cols-3">
            {latest.map((r) => (
              <li key={r.id} className="flex flex-col gap-2 rounded-md border border-border bg-card p-6">
                <p aria-label={`${r.rating} out of 5`} className="text-primary">{'★'.repeat(r.rating)}</p>
                <h3 className="font-serif text-xl">{r.title}</h3>
                <p className="text-sm leading-relaxed">{r.body}</p>
                <p className="text-xs text-muted-foreground">{r.customerName} · {r.product}</p>
              </li>
            ))}
          </ul>
        )}
        <ReviewForm status={status} products={products} />
      </Container>
    </section>
  )
}
