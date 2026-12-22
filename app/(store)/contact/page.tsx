import type { Metadata } from 'next'
import Link from 'next/link'
import { Container, Notice, PageHeader, linkButton } from '@/components/shared/page-parts'
import { loadCatalog } from '@/services/live-catalog'
import { siteConfig } from '@/data/site'

export const metadata: Metadata = {
  title: 'Contact us',
  description: 'Get in touch with PerroMart about puppies, orders or anything else.',
}

export default async function ContactPage() {
  await loadCatalog()
  const details = [
    { label: 'Email', value: siteConfig.contact.email, href: `mailto:${siteConfig.contact.email}` },
    { label: 'Phone', value: siteConfig.contact.phone, href: `tel:${siteConfig.contact.phone.replace(/[^+\d]/g, '')}` },
    { label: 'Address', value: siteConfig.contact.address },
  ]
  return (
    <>
      <PageHeader
        breadcrumbs={[{ label: 'Contact' }]}
        eyebrow="Contact"
        title="We would love to hear from you"
        description="Questions about a puppy, an order or a product? Reach us using the details below."
      />
      <Container className="grid gap-10 py-12 md:grid-cols-2 md:py-16">
        <dl className="flex flex-col divide-y divide-border rounded-md border border-border bg-card">
          {details.map((d) => (
            <div key={d.label} className="flex flex-col gap-1 px-5 py-4">
              <dt className="text-xs uppercase tracking-[0.2em] text-muted-foreground">{d.label}</dt>
              <dd className="break-words text-foreground">
                {d.href ? <a href={d.href} className="hover:text-primary">{d.value}</a> : d.value}
              </dd>
            </div>
          ))}
        </dl>
        <div className="flex flex-col gap-5">
          <h2 className="font-serif text-3xl">Enquiring about a puppy?</h2>
          <p className="leading-relaxed text-muted-foreground">
            The quickest way is to send an enquiry from the puppy&apos;s own page, so we know exactly who you are asking about.
          </p>
          <Link href="/puppies" className={`${linkButton.primary} self-start`}>
            Browse puppies
          </Link>
          <Notice>
            Looking for delivery or returns help? See our{' '}
            <Link href="/faq" className="underline underline-offset-2">
              FAQ
            </Link>
            .
          </Notice>
        </div>
      </Container>
    </>
  )
}
