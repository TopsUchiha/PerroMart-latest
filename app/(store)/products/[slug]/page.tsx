import { loadCatalog } from '@/services/live-catalog'
import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Star } from 'lucide-react'
import { ProductCard } from '@/components/products/product-card'
import { PurchasePanel } from '@/components/products/purchase-panel'
import { Gallery } from '@/components/shared/gallery'
import { Breadcrumbs, Container, SectionHeading } from '@/components/shared/page-parts'
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion'
import { shippingConfig } from '@/data/site'
import { submitReview } from '@/services/reviews'
import { formatDate } from '@/lib/format'
import { averageRating, catalog } from '@/services/catalog'

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  await loadCatalog()
  const { slug } = await params
  const product = catalog.productBySlug(slug)
  if (!product) return { title: 'Product not found' }
  return { title: product.name, description: product.summary, openGraph: { images: product.images.slice(0, 1) } }
}

const box = 'min-h-11 w-full rounded-md border border-border bg-background px-3 text-sm'

function Stars({ value, label }: { value: number; label: string }) {
  return (
    <span className="flex items-center gap-0.5" role="img" aria-label={label}>
      {[1, 2, 3, 4, 5].map((i) => (
        <Star key={i} aria-hidden className={i <= Math.round(value) ? 'size-4 fill-primary text-primary' : 'size-4 text-border'} />
      ))}
    </span>
  )
}

export default async function ProductPage({ params, searchParams }: { params: Promise<{ slug: string }>; searchParams: Promise<{ review?: string }> }) {
  const { review } = await searchParams
  await loadCatalog()
  const { slug } = await params
  const product = catalog.productBySlug(slug)
  if (!product) notFound()
  const category = catalog.categoryById(product.categoryId)
  const rating = averageRating(product)
  const suitable = product.suitableBreedIds.map((id) => catalog.breedById(id)).filter((b) => b !== undefined)
  const related = catalog.relatedProducts(product)

  return (
    <>
      <Container className="flex flex-col gap-10 py-10 md:py-14">
        <Breadcrumbs items={[{ label: 'Shop', href: '/shop' }, ...(category ? [{ label: category.name, href: `/shop?category=${category.slug}` }] : []), { label: product.name }]} />
        <div className="grid gap-10 lg:grid-cols-2 lg:gap-16">
          <Gallery images={product.images} alt={product.name} />
          <div className="flex flex-col gap-8">
            <div className="flex flex-col gap-3">
              {category && <p className="text-xs uppercase tracking-[0.2em] text-primary">{category.name}</p>}
              <h1 className="text-balance font-serif text-4xl font-medium leading-tight md:text-5xl">{product.name}</h1>
              {rating !== null && (
                <a href="#reviews" className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground">
                  <Stars value={rating} label={`Rated ${rating.toFixed(1)} out of 5`} />
                  {product.reviews.length} reviews
                </a>
              )}
              <p className="text-pretty leading-relaxed text-muted-foreground">{product.summary}</p>
            </div>
            <PurchasePanel product={product} />
            <Accordion multiple defaultValue={['description']} className="border-t border-border">
              <AccordionItem value="description">
                <AccordionTrigger className="font-serif text-xl">Description</AccordionTrigger>
                <AccordionContent className="flex flex-col gap-3 leading-relaxed text-foreground/85">
                  {product.description.map((p, i) => (
                    <p key={i}>{p}</p>
                  ))}
                </AccordionContent>
              </AccordionItem>
              {product.specifications.length > 0 && (
                <AccordionItem value="specs">
                  <AccordionTrigger className="font-serif text-xl">Specifications</AccordionTrigger>
                  <AccordionContent>
                    <dl className="flex flex-col">
                      {product.specifications.map((s) => (
                        <div key={s.label} className="flex justify-between gap-4 border-b border-border py-2 text-sm last:border-0">
                          <dt className="text-muted-foreground">{s.label}</dt>
                          <dd className="text-right">{s.value}</dd>
                        </div>
                      ))}
                    </dl>
                  </AccordionContent>
                </AccordionItem>
              )}
              <AccordionItem value="suitable">
                <AccordionTrigger className="font-serif text-xl">Breed suitability</AccordionTrigger>
                <AccordionContent className="text-sm leading-relaxed">
                  {suitable.length > 0 ? (
                    <p>
                      Recommended for{' '}
                      {suitable.map((b, i) => (
                        <span key={b.id}>
                          {i > 0 && ' and '}
                          <Link href={`/breeds/${b.slug}`} className="underline underline-offset-2">
                            {b.name}s
                          </Link>
                        </span>
                      ))}
                      .
                    </p>
                  ) : (
                    <p className="text-muted-foreground">This product has not been assessed for specific breeds. Please check sizing details or contact us for advice.</p>
                  )}
                </AccordionContent>
              </AccordionItem>
              <AccordionItem value="delivery">
                <AccordionTrigger className="font-serif text-xl">Delivery & returns</AccordionTrigger>
                <AccordionContent className="text-sm leading-relaxed text-foreground/85">
                  {shippingConfig.freeStandardThreshold !== null && `Standard US delivery is free on orders over $${shippingConfig.freeStandardThreshold}. `}
                  See{' '}
                  <Link href="/policies/delivery" className="underline underline-offset-2">
                    delivery information
                  </Link>
                  . Unused items can be returned in line with our{' '}
                  <Link href="/policies/returns" className="underline underline-offset-2">
                    returns policy
                  </Link>
                  .
                </AccordionContent>
              </AccordionItem>
            </Accordion>
          </div>
        </div>
      </Container>

      <section id="reviews" className="scroll-mt-28 border-t border-border bg-card py-16 md:py-20">
        <Container className="flex flex-col gap-10">
          <SectionHeading title="Reviews" description={rating !== null ? `${rating.toFixed(1)} out of 5 from ${product.reviews.length} reviews` : undefined} />
          {product.reviews.length === 0 ? (
            <p className="text-muted-foreground">There are no reviews yet. Be the first to leave one.</p>
          ) : (
            <ul className="grid gap-6 md:grid-cols-2">
              {product.reviews.map((r) => (
                <li key={r.id} className="flex flex-col gap-3 rounded-md border border-border bg-background p-6">
                  <div className="flex items-center justify-between gap-4">
                    <Stars value={r.rating} label={`${r.rating} out of 5`} />
                    <time dateTime={r.createdAt} className="text-xs text-muted-foreground">
                      {formatDate(r.createdAt)}
                    </time>
                  </div>
                  <h3 className="font-serif text-xl">{r.title}</h3>
                  <p className="text-sm leading-relaxed text-foreground/85">{r.body}</p>
                  <p className="text-xs text-muted-foreground">
                    {r.customerName}
                    {r.verifiedPurchase && ' · Verified purchase'}
                  </p>
                </li>
              ))}
            </ul>
          )}
          {review === 'sent' && <p role="status">Thank you. Your review will appear once our team approves it.</p>}
          {review === 'failed' && <p role="alert" className="text-destructive">Your review was not sent. Check each field and try again.</p>}
          <form action={submitReview} className="grid max-w-xl gap-3">
            <h3 className="font-serif text-2xl">Write a review</h3>
            <input type="hidden" name="productId" value={product.id} />
            <input type="hidden" name="slug" value={product.slug} />
            <input name="customerName" required minLength={2} maxLength={80} placeholder="Your name" aria-label="Your name" className={box} />
            <select name="rating" aria-label="Stars" className={box}>{[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n} stars</option>)}</select>
            <input name="title" required minLength={2} maxLength={120} placeholder="Title" aria-label="Title" className={box} />
            <textarea name="body" required minLength={5} maxLength={2000} rows={4} placeholder="Your review" aria-label="Your review" className={`${box} py-2`} />
            <button className="h-11 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground">Send review</button>
          </form>
        </Container>
      </section>

      {related.length > 0 && (
        <section className="py-16 md:py-20">
          <Container className="flex flex-col gap-10">
            <SectionHeading title="You may also like" />
            <div className="grid grid-cols-2 gap-x-6 gap-y-12 lg:grid-cols-4">
              {related.map((p) => (
                <ProductCard key={p.id} product={p} categoryName={catalog.categoryById(p.categoryId)?.name} />
              ))}
            </div>
          </Container>
        </section>
      )}
    </>
  )
}
