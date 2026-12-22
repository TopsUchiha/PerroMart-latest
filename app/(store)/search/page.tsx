import { loadCatalog } from '@/services/live-catalog'
import type { Metadata } from 'next'
import Link from 'next/link'
import { ProductCard } from '@/components/products/product-card'
import { PuppyCard } from '@/components/puppies/puppy-card'
import { Container, EmptyState, PageHeader, linkButton } from '@/components/shared/page-parts'
import { Input } from '@/components/ui/input'
import { catalog } from '@/services/catalog'

export const metadata: Metadata = { title: 'Search', robots: { index: false } }

const matches = (q: string, ...fields: (string | undefined)[]) => fields.some((f) => f?.toLowerCase().includes(q))

export default async function SearchPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  await loadCatalog()
  const { q: raw = '' } = await searchParams
  const term = raw.trim().slice(0, 100)
  const q = term.toLowerCase()

  const products = q ? catalog.products().filter((p) => matches(q, p.name, p.summary, catalog.categoryById(p.categoryId)?.name)) : []
  const puppies = q
    ? catalog.puppies().filter((p) => p.status !== 'sold' && matches(q, p.name, p.summary, p.colour, catalog.breedById(p.breedId)?.name))
    : []
  const breeds = q ? catalog.breeds().filter((b) => matches(q, b.name, b.tagline)) : []
  const articles = q ? catalog.articles().filter((a) => matches(q, a.title, a.excerpt, a.category)) : []
  const total = products.length + puppies.length + breeds.length + articles.length

  return (
    <>
      <PageHeader breadcrumbs={[{ label: 'Search' }]} eyebrow="Search" title={term ? `Results for “${term}”` : 'Search PerroMart'}>
        <form action="/search" role="search" className="flex max-w-xl gap-3">
          <label htmlFor="search-q" className="sr-only">
            Search products, puppies and guides
          </label>
          <Input id="search-q" name="q" type="search" defaultValue={term} placeholder="Search products, puppies and guides" className="h-12" maxLength={100} />
          <button type="submit" className={linkButton.primary}>
            Search
          </button>
        </form>
      </PageHeader>
      <Container className="flex flex-col gap-14 py-12 md:py-16">
        {term && total === 0 && (
          <EmptyState
            title="No results found"
            description="Try a different word, or browse the shop and our available puppies."
            action={
              <Link href="/shop" className={linkButton.outline}>
                Browse the shop
              </Link>
            }
          />
        )}
        {puppies.length > 0 && (
          <ResultGroup title="Puppies" count={puppies.length}>
            <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
              {puppies.map((p) => (
                <PuppyCard key={p.id} puppy={p} breed={catalog.breedById(p.breedId)} />
              ))}
            </div>
          </ResultGroup>
        )}
        {products.length > 0 && (
          <ResultGroup title="Products" count={products.length}>
            <div className="grid grid-cols-2 gap-6 lg:grid-cols-4">
              {products.map((p) => (
                <ProductCard key={p.id} product={p} categoryName={catalog.categoryById(p.categoryId)?.name} />
              ))}
            </div>
          </ResultGroup>
        )}
        {(breeds.length > 0 || articles.length > 0) && (
          <ResultGroup title="Breeds & guides" count={breeds.length + articles.length}>
            <ul className="flex flex-col divide-y divide-border border-y border-border">
              {breeds.map((b) => (
                <ResultLink key={b.id} href={`/breeds/${b.slug}`} label="Breed" title={b.name} body={b.tagline} />
              ))}
              {articles.map((a) => (
                <ResultLink key={a.slug} href={`/journal/${a.slug}`} label="Journal" title={a.title} body={a.excerpt} />
              ))}
            </ul>
          </ResultGroup>
        )}
      </Container>
    </>
  )
}

function ResultGroup({ title, count, children }: { title: string; count: number; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-6">
      <h2 className="font-serif text-3xl">
        {title} <span className="text-base text-muted-foreground">({count})</span>
      </h2>
      {children}
    </section>
  )
}

function ResultLink({ href, label, title, body }: { href: string; label: string; title: string; body: string }) {
  return (
    <li>
      <Link href={href} className="flex flex-col gap-1 py-4 hover:bg-muted/50">
        <span className="text-xs uppercase tracking-[0.2em] text-primary">{label}</span>
        <span className="font-serif text-xl">{title}</span>
        <span className="text-sm text-muted-foreground">{body}</span>
      </Link>
    </li>
  )
}
