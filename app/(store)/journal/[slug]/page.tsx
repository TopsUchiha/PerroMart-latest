import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Breadcrumbs, Container, linkButton } from '@/components/shared/page-parts'
import { catalog } from '@/services/catalog'

export function generateStaticParams() {
  return catalog.articles().map((a) => ({ slug: a.slug }))
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const article = catalog.articleBySlug(slug)
  if (!article) return { title: 'Article not found' }
  return { title: article.title, description: article.excerpt, openGraph: { type: 'article', images: [article.image] } }
}

export default async function ArticlePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const article = catalog.articleBySlug(slug)
  if (!article) notFound()
  return (
    <article>
      <Container className="flex max-w-3xl flex-col gap-6 py-10 md:py-14">
        <Breadcrumbs items={[{ label: 'Journal', href: '/journal' }, { label: article.title }]} />
        <p className="text-xs uppercase tracking-[0.2em] text-primary">
          {article.category} · {article.readingMinutes} min read
        </p>
        <h1 className="text-balance font-serif text-4xl font-medium leading-tight md:text-5xl">{article.title}</h1>
        <p className="text-pretty text-lg leading-relaxed text-muted-foreground">{article.excerpt}</p>
        <div className="relative aspect-[16/9] overflow-hidden rounded-md bg-muted">
          <Image src={article.image} alt="" fill priority sizes="(min-width: 768px) 768px, 100vw" className="object-cover" />
        </div>
        <div className="flex flex-col gap-8 pt-4">
          {article.body.map((section, i) => (
            <section key={section.heading ?? i} className="flex flex-col gap-3">
              {section.heading && <h2 className="font-serif text-2xl">{section.heading}</h2>}
              {section.paragraphs.map((p) => (
                <p key={p} className="text-pretty leading-relaxed text-foreground/85">
                  {p}
                </p>
              ))}
            </section>
          ))}
        </div>
        <Link href="/journal" className={`${linkButton.text} pt-6`}>
          Back to the Journal
        </Link>
      </Container>
    </article>
  )
}
