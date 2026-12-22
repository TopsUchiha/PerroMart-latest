import { loadCatalog } from '@/services/live-catalog'
import type { Metadata } from 'next'
import { ShopBrowser } from '@/components/products/shop-browser'
import { Container, PageHeader } from '@/components/shared/page-parts'
import { catalog } from '@/services/catalog'

export const metadata: Metadata = {
  title: 'Shop',
  description: 'Food, grooming, beds, collars, toys and everyday essentials chosen for small and toy breeds.',
}

export default async function ShopPage({ searchParams }: { searchParams: Promise<{ category?: string }> }) {
  await loadCatalog()
  const { category } = await searchParams
  return (
    <>
      <PageHeader breadcrumbs={[{ label: 'Shop' }]} eyebrow="The shop" title="Considered essentials" description="A focused collection for comfort, care and play — chosen with small breeds in mind." />
      <Container className="py-12 md:py-16">
        <ShopBrowser products={catalog.products()} categories={catalog.categories()} breeds={catalog.breeds()} initialCategory={typeof category === 'string' ? category : undefined} />
      </Container>
    </>
  )
}
