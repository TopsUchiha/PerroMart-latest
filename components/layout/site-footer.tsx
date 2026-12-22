import Image from 'next/image'
import Link from 'next/link'
import { NewsletterForm } from '@/components/forms/newsletter-form'
import { footerNav, siteConfig } from '@/data/site'

const columns = [
  { title: 'Shop', links: footerNav.shop },
  { title: 'Puppies', links: footerNav.puppies },
  { title: 'Customer care', links: footerNav.service },
  { title: 'About', links: footerNav.about },
]

export function SiteFooter() {
  return (
    <footer className="border-t border-border bg-card">
      <div className="mx-auto grid max-w-7xl grid-cols-[minmax(0,1fr)] gap-12 px-4 py-16 md:px-8 lg:grid-cols-[1.2fr_2fr]">
        <div className="flex flex-col gap-6">
          <Image src="/images/logo-full.png" alt="PerroMart dog pet shop" width={492} height={498} className="h-auto w-44" />
          <p className="max-w-sm text-sm leading-relaxed text-muted-foreground">{siteConfig.description}</p>
          <div className="flex flex-col gap-3">
            <p className="font-serif text-xl">The PerroMart newsletter</p>
            <p className="text-sm text-muted-foreground">New arrivals, care guides and puppy news — never more than twice a month.</p>
            <NewsletterForm idPrefix="footer" />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-8 sm:grid-cols-4">
          {columns.map((col) => (
            <nav key={col.title} aria-label={col.title} className="flex flex-col gap-3">
              <h2 className="text-xs font-medium uppercase tracking-[0.2em] text-foreground">{col.title}</h2>
              <ul className="flex flex-col gap-2">
                {col.links.map((l) => (
                  <li key={l.href}>
                    <Link href={l.href} className="text-sm text-muted-foreground transition-colors hover:text-foreground">
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
      </div>
      <div className="border-t border-border">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-6 text-xs text-muted-foreground md:flex-row md:items-center md:justify-between md:px-8">
          <address className="not-italic">
            {siteConfig.contact.address} ·{' '}
            <a href={`mailto:${siteConfig.contact.email}`} className="hover:text-foreground">{siteConfig.contact.email}</a> ·{' '}
            <a href={`tel:${siteConfig.contact.phone.replace(/[^+\d]/g, '')}`} className="whitespace-nowrap hover:text-foreground">{siteConfig.contact.phone}</a>
          </address>
          <ul className="flex flex-wrap gap-4" aria-label="Social media">
            {siteConfig.social.map((s) => (
              <li key={s.label}>
                {s.url ? (
                  <a href={s.url} target="_blank" rel="noopener noreferrer" className="hover:text-foreground">{s.label}</a>
                ) : (
                  s.label
                )}
              </li>
            ))}
          </ul>
          <p>© {new Date().getFullYear()} {siteConfig.name}</p>
        </div>
      </div>
    </footer>
  )
}
