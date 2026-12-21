import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowRight } from 'lucide-react'
import { ProductCard } from '@/components/products/product-card'
import { PuppyCard } from '@/components/puppies/puppy-card'
import { Breadcrumbs, Container, SectionHeading, linkButton } from '@/components/shared/page-parts'
import { catalog } from '@/services/catalog'

export function generateStaticParams() {
  return catalog.breeds().map((b) => ({ slug: b.slug }))
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const breed = catalog.breedBySlug(slug)
  if (!breed) return { title: 'Breed not found' }
  return { title: breed.name, description: breed.summary, openGraph: { images: [breed.image] } }
}

export default async function BreedPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const breed = catalog.breedBySlug(slug)
  if (!breed) notFound()
  const puppies = catalog.puppiesByBreed(breed.id).filter((p) => p.status !== 'sold').slice(0, 3)
  const products = catalog.productsByBreed(breed.id).slice(0, 4)
  const facts = [
    { label: 'Size', value: breed.size.category },
    { label: 'Height', value: breed.size.height },
    { label: 'Weight', value: breed.size.weight },
    ...breed.characteristics,
  ]

  return (
    <>
      <section className="border-b border-border bg-card">
        <Container className="grid gap-10 py-10 md:py-14 lg:grid-cols-2 lg:items-center lg:gap-16">
          <div className="flex flex-col gap-6">
            <Breadcrumbs items={[{ label: 'Dog Breeds', href: '/breeds' }, { label: breed.name }]} />
            <h1 className="text-balance font-serif text-5xl font-medium leading-tight md:text-7xl">{breed.name}</h1>
            <p className="font-serif text-2xl italic text-primary">{breed.tagline}</p>
            <p className="text-pretty leading-relaxed text-muted-foreground">{breed.summary}</p>
            <div className="flex flex-wrap gap-3">
              <Link href={`/puppies?breed=${breed.slug}`} className={linkButton.primary}>
                View {breed.name} puppies
              </Link>
              <Link href="/shop" className={linkButton.outline}>
                Shop essentials
              </Link>
            </div>
          </div>
          <div className="relative aspect-[4/5] overflow-hidden rounded-md">
            <Image src={breed.image} alt={`A ${breed.name}`} fill priority sizes="(min-width: 1024px) 50vw, 100vw" className="object-cover" />
          </div>
        </Container>
      </section>

      <Container className="grid gap-12 py-16 md:py-20 lg:grid-cols-[1.4fr_1fr] lg:gap-20">
        <div className="flex flex-col gap-10">
          <div className="flex flex-col gap-4">
            <h2 className="font-serif text-3xl md:text-4xl">About the breed</h2>
            {breed.description.map((p, i) => (
              <p key={i} className="text-pretty leading-relaxed text-foreground/85">
                {p}
              </p>
            ))}
          </div>
          <div className="flex flex-col gap-4">
            <h2 className="font-serif text-3xl md:text-4xl">Coat & grooming</h2>
            <p className="leading-relaxed text-foreground/85">{breed.coat}</p>
            <ul className="flex list-disc flex-col gap-2 pl-5 leading-relaxed text-foreground/85">
              {breed.grooming.map((g) => (
                <li key={g}>{g}</li>
              ))}
            </ul>
          </div>
          {breed.gallery.length > 0 && (
            <div className="grid grid-cols-2 gap-4">
              {breed.gallery.slice(0, 2).map((src) => (
                <div key={src} className="relative aspect-square overflow-hidden rounded-md bg-muted">
                  <Image src={src} alt={`A ${breed.name}`} fill sizes="(min-width: 1024px) 30vw, 50vw" className="object-cover" />
                </div>
              ))}
            </div>
          )}
        </div>
        <aside aria-label="Breed at a glance" className="h-fit rounded-md border border-border bg-card p-8 lg:sticky lg:top-32">
          <h2 className="mb-4 font-serif text-2xl">At a glance</h2>
          <dl className="flex flex-col">
            {facts.map((f) => (
              <div key={f.label} className="flex justify-between gap-4 border-b border-border py-3 last:border-0">
                <dt className="text-sm text-muted-foreground">{f.label}</dt>
                <dd className="text-right text-sm">{f.value}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-6 text-xs leading-relaxed text-muted-foreground">General breed information only. Individual dogs vary — speak to a vet about the health and care needs of any specific puppy.</p>
        </aside>
      </Container>

      {puppies.length > 0 && (
        <section className="bg-card py-16 md:py-20">
          <Container className="flex flex-col gap-10">
            <SectionHeading
              title={`${breed.name} puppies`}
              action={
                <Link href={`/puppies?breed=${breed.slug}`} className={linkButton.text}>
                  View all <ArrowRight className="size-4" aria-hidden />
                </Link>
              }
            />
            <div className="grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
              {puppies.map((p) => (
                <PuppyCard key={p.id} puppy={p} breed={breed} />
              ))}
            </div>
          </Container>
        </section>
      )}

      {products.length > 0 && (
        <section className="py-16 md:py-20">
          <Container className="flex flex-col gap-10">
            <SectionHeading title={`Recommended for ${breed.name}s`} />
            <div className="grid grid-cols-2 gap-x-6 gap-y-12 lg:grid-cols-4">
              {products.map((p) => (
                <ProductCard key={p.id} product={p} categoryName={catalog.categoryById(p.categoryId)?.name} />
              ))}
            </div>
          </Container>
        </section>
      )}
    </>
  )
}
