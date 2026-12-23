import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight, HeartHandshake, PackageCheck, ShieldCheck, Sparkles } from 'lucide-react'
import { BreedCard } from '@/components/breeds/breed-card'
import { NewsletterForm } from '@/components/forms/newsletter-form'
import { ProductCard } from '@/components/products/product-card'
import { PuppyCard } from '@/components/puppies/puppy-card'
import { Container, SectionHeading, linkButton } from '@/components/shared/page-parts'
import { shippingConfig } from '@/data/site'
import { catalog } from '@/services/catalog'

export function Hero() {
  return (
    <section className="relative isolate overflow-hidden">
      <div className="absolute inset-0 -z-10">
        <Image src="/images/hero.png" alt="" fill priority fetchPriority="high" sizes="100vw" className="object-cover object-[70%_center]" />
        <div className="absolute inset-0 bg-gradient-to-r from-background via-background/85 to-background/10 md:via-background/70" />
      </div>
      <Container className="flex min-h-[78vh] flex-col justify-center gap-8 py-20 md:min-h-[86vh]">
        <p className="animate-in fade-in slide-in-from-bottom-2 text-xs uppercase tracking-[0.3em] text-primary duration-700">Puppies · Essentials · Care</p>
        <h1 className="max-w-2xl animate-in fade-in slide-in-from-bottom-3 text-balance font-serif text-5xl font-medium leading-[1.02] duration-700 md:text-7xl lg:text-8xl">
          For the dogs who make a house a home.
        </h1>
        <p className="max-w-lg animate-in fade-in slide-in-from-bottom-4 text-pretty text-base leading-relaxed text-foreground/80 duration-1000 md:text-lg">
          Meet our Cavalier King Charles Spaniel and Shih Tzu puppies, and shop beautifully made essentials for every stage of their lives.
        </p>
        <div className="flex animate-in flex-wrap gap-3 fade-in duration-1000">
          <Link href="/puppies" className={linkButton.primary}>
            Meet the puppies <ArrowRight className="size-4" aria-hidden />
          </Link>
          <Link href="/shop" className={linkButton.outline}>
            Shop essentials
          </Link>
        </div>
      </Container>
    </section>
  )
}

export function Introduction() {
  return (
    <section className="py-20 md:py-28">
      <Container className="grid items-center gap-12 md:grid-cols-2 md:gap-20">
        <div className="relative aspect-[4/5] overflow-hidden rounded-md">
          <Image src="/images/intro.png" alt="A puppy settling into a soft bed beside a window" fill sizes="(min-width: 768px) 50vw, 100vw" className="object-cover" />
        </div>
        <div className="flex flex-col gap-6">
          <p className="text-xs uppercase tracking-[0.25em] text-primary">Welcome to PerroMart</p>
          <h2 className="text-balance font-serif text-4xl font-medium leading-tight md:text-5xl">A quieter, more considered way to welcome a dog.</h2>
          <p className="text-pretty leading-relaxed text-muted-foreground">
            We bring together two things we care about: introducing families to puppies with clear, honest information, and curating the everyday things that keep dogs comfortable, well-groomed and happy.
          </p>
          <p className="text-pretty leading-relaxed text-muted-foreground">
            Every enquiry is answered by a person, every product is chosen with small breeds in mind, and we never rush a decision as important as this one.
          </p>
          <Link href="/about" className={linkButton.text}>
            Read our story <ArrowRight className="size-4" aria-hidden />
          </Link>
        </div>
      </Container>
    </section>
  )
}

export function FeaturedPuppies() {
  const puppies = catalog.puppies().filter((p) => p.status !== 'sold').slice(0, 3)
  return (
    <section className="bg-card py-20 md:py-28">
      <Container className="flex flex-col gap-12">
        <SectionHeading
          eyebrow="Available now"
          title="Puppies looking for their people"
          description="Each listing shows exactly what we know. Ask us anything — we would rather you had every answer before you decide."
          action={
            <Link href="/puppies" className={linkButton.text}>
              View all puppies <ArrowRight className="size-4" aria-hidden />
            </Link>
          }
        />
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-3">
          {puppies.map((p) => (
            <PuppyCard key={p.id} puppy={p} breed={catalog.breedById(p.breedId)} />
          ))}
        </div>
      </Container>
    </section>
  )
}

export function BreedsShowcase() {
  const breeds = catalog.featuredBreeds()
  return (
    <section className="py-20 md:py-28">
      <Container className="flex flex-col gap-12">
        <SectionHeading eyebrow="Our breeds" title="Two gentle companions" description="Affectionate, adaptable and devoted — get to know each breed before you meet a puppy." />
        <div className="grid gap-6 md:grid-cols-2">
          {breeds.map((b) => (
            <BreedCard key={b.id} breed={b} availableCount={catalog.puppiesByBreed(b.id).filter((p) => p.status === 'available').length} />
          ))}
        </div>
      </Container>
    </section>
  )
}

export function ShopCategories() {
  const categories = catalog.categories()
  return (
    <section className="border-y border-border py-20 md:py-28">
      <Container className="flex flex-col gap-12">
        <SectionHeading
          eyebrow="The shop"
          title="Everyday essentials, thoughtfully chosen"
          action={
            <Link href="/shop" className={linkButton.text}>
              Browse the shop <ArrowRight className="size-4" aria-hidden />
            </Link>
          }
        />
        <ul className="grid grid-cols-2 gap-x-6 gap-y-10 md:grid-cols-4">
          {categories.map((c) => (
            <li key={c.id}>
              <Link href={`/shop?category=${c.slug}`} className="group flex flex-col gap-3">
                <div className="relative aspect-square overflow-hidden rounded-md bg-muted">
                  <Image src={c.image} alt="" fill sizes="(min-width: 768px) 25vw, 50vw" className="object-cover transition-transform duration-700 group-hover:scale-[1.04]" />
                </div>
                <span className="font-serif text-xl group-hover:text-primary">{c.name}</span>
              </Link>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  )
}

export function FeaturedProducts() {
  const products = catalog.featuredProducts().slice(0, 4)
  return (
    <section className="py-20 md:py-28">
      <Container className="flex flex-col gap-12">
        <SectionHeading eyebrow="Customer favourites" title="Loved by small dogs" />
        <div className="grid grid-cols-2 gap-x-6 gap-y-12 lg:grid-cols-4">
          {products.map((p) => (
            <ProductCard key={p.id} product={p} categoryName={catalog.categoryById(p.categoryId)?.name} />
          ))}
        </div>
      </Container>
    </section>
  )
}

const promises = [
  { icon: HeartHandshake, title: 'Personal guidance', body: 'Talk to a real person about every puppy enquiry, from first question to collection.' },
  { icon: ShieldCheck, title: 'Honest listings', body: 'We only publish health and background details that have been verified and supplied by the breeder.' },
  { icon: Sparkles, title: 'Curated, not crowded', body: 'A focused range chosen for small and toy breeds — nothing we wouldn’t use at home.' },
  {
    icon: PackageCheck,
    title: 'Careful delivery',
    body:
      shippingConfig.freeStandardThreshold !== null
        ? `Packed with care and delivered across the USA, with free standard delivery on orders over $${shippingConfig.freeStandardThreshold}.`
        : 'Packed with care and delivered across the USA.',
  },
]

export function Promises() {
  return (
    <section className="bg-primary py-20 text-primary-foreground md:py-24">
      <Container className="flex flex-col gap-12">
        <h2 className="max-w-2xl text-balance font-serif text-4xl font-medium leading-tight md:text-5xl">Why families choose PerroMart</h2>
        <ul className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          {promises.map((p) => (
            <li key={p.title} className="flex flex-col gap-3 border-t border-primary-foreground/25 pt-6">
              <p.icon className="size-6" aria-hidden />
              <h3 className="font-serif text-2xl">{p.title}</h3>
              <p className="text-sm leading-relaxed text-primary-foreground/80">{p.body}</p>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  )
}

export function Testimonials() {
  const items = catalog.testimonials()
  if (items.length === 0) return null
  return (
    <section className="py-20 md:py-28">
      <Container className="flex flex-col gap-12">
        <SectionHeading eyebrow="Kind words" title="From our community" description="These are illustrative examples and will be replaced with verified customer reviews." />
        <ul className="grid gap-6 md:grid-cols-3">
          {items.map((t) => (
            <li key={t.id}>
              <figure className="flex h-full flex-col justify-between gap-6 rounded-md border border-border bg-card p-8">
                <blockquote className="font-serif text-2xl leading-snug">&ldquo;{t.quote}&rdquo;</blockquote>
                <figcaption className="text-xs uppercase tracking-[0.15em] text-muted-foreground">
                  {t.author} · {t.context}
                </figcaption>
              </figure>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  )
}

export function JournalPreview() {
  const articles = catalog.articles().slice(0, 3)
  return (
    <section className="bg-card py-20 md:py-28">
      <Container className="flex flex-col gap-12">
        <SectionHeading
          eyebrow="The Journal"
          title="Care guides & stories"
          action={
            <Link href="/journal" className={linkButton.text}>
              Read the journal <ArrowRight className="size-4" aria-hidden />
            </Link>
          }
        />
        <div className="grid gap-10 md:grid-cols-3">
          {articles.map((a) => (
            <article key={a.slug} className="group flex flex-col gap-4">
              <div className="relative aspect-[3/2] overflow-hidden rounded-md bg-muted">
                <Image src={a.image} alt="" fill sizes="(min-width: 768px) 33vw, 100vw" className="object-cover transition-transform duration-700 group-hover:scale-[1.03]" />
              </div>
              <p className="text-xs uppercase tracking-[0.15em] text-muted-foreground">
                {a.category} · {a.readingMinutes} min read
              </p>
              <h3 className="font-serif text-2xl leading-snug">
                <Link href={`/journal/${a.slug}`} className="hover:text-primary">
                  {a.title}
                </Link>
              </h3>
              <p className="text-sm leading-relaxed text-muted-foreground">{a.excerpt}</p>
            </article>
          ))}
        </div>
      </Container>
    </section>
  )
}

export function NewsletterBand() {
  return (
    <section className="py-20 md:py-28">
      <Container className="flex flex-col items-center gap-6 text-center">
        <h2 className="max-w-2xl text-balance font-serif text-4xl font-medium leading-tight md:text-5xl">Be first to hear about new puppies</h2>
        <p className="max-w-lg text-pretty leading-relaxed text-muted-foreground">Join our letters for new arrivals, seasonal edits and practical care advice.</p>
        <NewsletterForm idPrefix="home" />
      </Container>
    </section>
  )
}
