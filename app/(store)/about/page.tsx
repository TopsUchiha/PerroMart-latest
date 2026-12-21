import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { Container, PageHeader, linkButton } from '@/components/shared/page-parts'

export const metadata: Metadata = {
  title: 'Our story',
  description: 'PerroMart is a premium dog boutique for Cavalier King Charles Spaniel and Shih Tzu families.',
}

const values = [
  { title: 'Two breeds, known well', body: 'We focus on Cavaliers and Shih Tzus so our advice, products and puppies are chosen with real familiarity.' },
  { title: 'Honest information', body: 'We only share puppy details that have been verified and supplied by the breeder — never guesses.' },
  { title: 'Personal service', body: 'Every enquiry is answered by a person, and nothing is reserved until we have spoken with you.' },
]

export default function AboutPage() {
  return (
    <>
      <PageHeader breadcrumbs={[{ label: 'About' }]} eyebrow="Our story" title="A small boutique for well-loved dogs" />
      <Container className="grid items-center gap-10 py-12 md:grid-cols-2 md:py-16">
        <div className="relative aspect-[4/3] overflow-hidden rounded-md bg-muted">
          <Image src="/images/intro.png" alt="A puppy resting at home" fill sizes="(min-width: 768px) 50vw, 100vw" className="object-cover" />
        </div>
        <div className="flex flex-col gap-5 leading-relaxed text-muted-foreground">
          <p className="text-pretty">
            Our main store is in Ohio. PerroMart began with a simple idea: finding a puppy and caring for a dog should feel calm, considered and personal.
          </p>
          <p className="text-pretty">
            Alongside our puppies, we keep a short, carefully chosen range of food, grooming tools, beds and everyday essentials — the
            things we would choose for our own dogs.
          </p>
        </div>
      </Container>
      <section className="border-t border-border bg-card">
        <Container className="grid gap-8 py-12 md:grid-cols-3 md:py-16">
          {values.map((v) => (
            <div key={v.title} className="flex flex-col gap-3">
              <h2 className="font-serif text-2xl">{v.title}</h2>
              <p className="text-sm leading-relaxed text-muted-foreground">{v.body}</p>
            </div>
          ))}
        </Container>
      </section>
      <Container className="flex flex-wrap gap-4 py-12">
        <Link href="/puppies" className={linkButton.primary}>
          Meet our puppies
        </Link>
        <Link href="/shop" className={linkButton.outline}>
          Visit the shop
        </Link>
      </Container>
    </>
  )
}
