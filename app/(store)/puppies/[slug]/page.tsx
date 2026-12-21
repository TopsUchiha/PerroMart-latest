import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { PuppyEnquiryForm } from '@/components/forms/puppy-enquiry-form'
import { PuppyCard, PuppyStatusBadge } from '@/components/puppies/puppy-card'
import { Gallery } from '@/components/shared/gallery'
import { Breadcrumbs, Container, Notice, SectionHeading, linkButton } from '@/components/shared/page-parts'
import { formatAge, formatDate, formatPrice } from '@/lib/format'
import { catalog } from '@/services/catalog'

export function generateStaticParams() {
  return catalog.puppies().map((p) => ({ slug: p.slug }))
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const puppy = catalog.puppyBySlug(slug)
  if (!puppy) return { title: 'Puppy not found' }
  const breed = catalog.breedById(puppy.breedId)
  return { title: `${puppy.name} — ${breed?.name ?? 'Puppy'}`, description: puppy.summary, openGraph: { images: puppy.images.slice(0, 1) } }
}

export default async function PuppyPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const puppy = catalog.puppyBySlug(slug)
  if (!puppy) notFound()
  const breed = catalog.breedById(puppy.breedId)
  const siblings = catalog
    .puppiesByBreed(puppy.breedId)
    .filter((p) => p.id !== puppy.id && p.status !== 'sold')
    .slice(0, 3)
  const enquirable = catalog
    .puppies()
    .filter((p) => p.status !== 'sold')
    .map((p) => ({ id: p.id, label: `${p.name} — ${catalog.breedById(p.breedId)?.name ?? ''}` }))

  const facts = [
    { label: 'Breed', value: breed?.name ?? '—' },
    { label: 'Gender', value: puppy.gender === 'male' ? 'Male' : 'Female' },
    { label: 'Age', value: formatAge(puppy.dateOfBirth) },
    { label: 'Date of birth', value: formatDate(puppy.dateOfBirth) },
    { label: 'Colour', value: puppy.colour },
    { label: 'Price', value: puppy.price !== null ? formatPrice(puppy.price) : 'On enquiry' },
  ]

  return (
    <>
      <Container className="flex flex-col gap-10 py-10 md:py-14">
        <Breadcrumbs items={[{ label: 'Puppies', href: '/puppies' }, { label: puppy.name }]} />
        <div className="grid gap-10 lg:grid-cols-2 lg:gap-16">
          <Gallery images={puppy.images} alt={puppy.name}>
            <PuppyStatusBadge status={puppy.status} className="absolute left-4 top-4" />
          </Gallery>
          <div className="flex flex-col gap-8">
            <div className="flex flex-col gap-3">
              {breed && (
                <Link href={`/breeds/${breed.slug}`} className="text-xs uppercase tracking-[0.2em] text-primary hover:underline">
                  {breed.name}
                </Link>
              )}
              <h1 className="font-serif text-5xl font-medium md:text-6xl">{puppy.name}</h1>
              <p className="text-pretty text-lg leading-relaxed text-muted-foreground">{puppy.summary}</p>
            </div>
            {puppy.isDemo && <Notice>This is a demonstration listing. Real puppy details will be supplied and verified by the breeder before publication.</Notice>}
            <dl className="grid grid-cols-2 border-t border-border">
              {facts.map((f) => (
                <div key={f.label} className="flex flex-col gap-1 border-b border-border py-4">
                  <dt className="text-xs uppercase tracking-[0.15em] text-muted-foreground">{f.label}</dt>
                  <dd className="text-sm">{f.value}</dd>
                </div>
              ))}
            </dl>
            <div className="flex flex-col gap-4">
              {puppy.description.map((p, i) => (
                <p key={i} className="text-pretty leading-relaxed text-foreground/85">
                  {p}
                </p>
              ))}
            </div>
            {puppy.parents.length > 0 && (
              <div className="flex flex-col gap-3">
                <h2 className="font-serif text-2xl">Parents</h2>
                <ul className="grid gap-3 sm:grid-cols-2">
                  {puppy.parents.map((p) => (
                    <li key={p.role} className="rounded-md border border-border bg-card p-4">
                      <p className="text-xs uppercase tracking-[0.15em] text-muted-foreground">{p.role}</p>
                      <p className="font-serif text-xl">{p.name}</p>
                      {p.notes && <p className="text-sm text-muted-foreground">{p.notes}</p>}
                    </li>
                  ))}
                </ul>
              </div>
            )}
            <div className="flex flex-col gap-3">
              <h2 className="font-serif text-2xl">Health information</h2>
              {puppy.verifiedHealthInfo.length > 0 ? (
                <ul className="flex list-disc flex-col gap-1 pl-5 text-sm leading-relaxed">
                  {puppy.verifiedHealthInfo.map((h) => (
                    <li key={h}>{h}</li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm leading-relaxed text-muted-foreground">
                  Verified health details will be provided by the breeder. Please ask us about health checks, vaccinations and documentation when you enquire.
                </p>
              )}
            </div>
          </div>
        </div>
      </Container>

      <section id="enquire" className="scroll-mt-28 border-t border-border bg-card py-16 md:py-20">
        <Container className="grid gap-10 lg:grid-cols-[1fr_1.2fr] lg:gap-16">
          <div className="flex flex-col gap-4">
            <h2 className="text-balance font-serif text-4xl font-medium">{puppy.status === 'sold' ? `${puppy.name} has found a home` : `Enquire about ${puppy.name}`}</h2>
            <p className="leading-relaxed text-muted-foreground">
              {puppy.status === 'sold'
                ? 'This puppy is no longer available, but you are welcome to enquire about another puppy or ask to be told about future litters.'
                : puppy.status === 'reserved'
                  ? 'This puppy is currently reserved. You can still enquire and we will let you know if their status changes.'
                  : 'Send us a message and a member of our team will reply personally to talk through next steps.'}
            </p>
            <Link href="/policies/puppy-sales" className={linkButton.text}>
              Read our puppy sales policy
            </Link>
          </div>
          <PuppyEnquiryForm puppies={enquirable} defaultPuppyId={puppy.status !== 'sold' ? puppy.id : undefined} />
        </Container>
      </section>

      {siblings.length > 0 && (
        <section className="py-16 md:py-20">
          <Container className="flex flex-col gap-10">
            <SectionHeading title={`More ${breed?.name ?? ''} puppies`} />
            <div className="grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
              {siblings.map((p) => (
                <PuppyCard key={p.id} puppy={p} breed={breed} />
              ))}
            </div>
          </Container>
        </section>
      )}
    </>
  )
}
