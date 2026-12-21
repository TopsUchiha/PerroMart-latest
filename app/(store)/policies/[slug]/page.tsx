import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Container, Notice, PageHeader } from '@/components/shared/page-parts'
import { policies, policyBySlug } from '@/data/policies'

export function generateStaticParams() {
  return policies.map((p) => ({ slug: p.slug }))
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const policy = policyBySlug(slug)
  return policy ? { title: policy.title, description: policy.summary } : { title: 'Policy not found' }
}

export default async function PolicyPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const policy = policyBySlug(slug)
  if (!policy) notFound()
  return (
    <>
      <PageHeader breadcrumbs={[{ label: 'Policies' }, { label: policy.title }]} eyebrow="Policies" title={policy.title} description={policy.summary} />
      <Container className="grid gap-10 py-12 md:grid-cols-[1fr_16rem] md:py-16">
        <div className="flex max-w-3xl flex-col gap-8">
          {policy.sections.map((s) => (
            <section key={s.heading} className="flex flex-col gap-3">
              <h2 className="font-serif text-2xl">{s.heading}</h2>
              {s.paragraphs.map((p) => (
                <p key={p} className="leading-relaxed text-muted-foreground">
                  {p}
                </p>
              ))}
            </section>
          ))}
          <Notice>This policy is a working draft and should be reviewed by the business before launch.</Notice>
        </div>
        <nav aria-label="Policies" className="flex flex-col gap-2 self-start border-l border-border pl-5 text-sm">
          {policies.map((p) => (
            <Link
              key={p.slug}
              href={`/policies/${p.slug}`}
              aria-current={p.slug === policy.slug ? 'page' : undefined}
              className={p.slug === policy.slug ? 'font-medium text-foreground' : 'text-muted-foreground hover:text-foreground'}
            >
              {p.title}
            </Link>
          ))}
        </nav>
      </Container>
    </>
  )
}
