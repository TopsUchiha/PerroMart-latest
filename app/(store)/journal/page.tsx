import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { Container, PageHeader } from '@/components/shared/page-parts'
import { catalog } from '@/services/catalog'

export const metadata: Metadata = {
  title: 'The Journal',
  description: 'Practical guides on puppy preparation, grooming, nutrition and our breeds.',
}

export default function JournalPage() {
  const articles = catalog.articles()
  return (
    <>
      <PageHeader breadcrumbs={[{ label: 'Journal' }]} eyebrow="The Journal" title="Guides for life with your dog" />
      <Container className="grid gap-10 py-12 sm:grid-cols-2 md:py-16 lg:grid-cols-3">
        {articles.map((a) => (
          <Link key={a.slug} href={`/journal/${a.slug}`} className="group flex flex-col gap-4">
            <div className="relative aspect-[4/3] overflow-hidden rounded-md bg-muted">
              <Image src={a.image} alt="" fill sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw" className="object-cover transition-transform duration-500 group-hover:scale-105" />
            </div>
            <p className="text-xs uppercase tracking-[0.2em] text-primary">
              {a.category} · {a.readingMinutes} min read
            </p>
            <h2 className="text-balance font-serif text-2xl leading-snug group-hover:underline">{a.title}</h2>
            <p className="text-sm leading-relaxed text-muted-foreground">{a.excerpt}</p>
          </Link>
        ))}
      </Container>
    </>
  )
}
