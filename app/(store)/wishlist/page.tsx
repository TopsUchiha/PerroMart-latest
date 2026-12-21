import type { Metadata } from 'next'
import { WishlistView } from '@/components/cart/wishlist-view'
import { Container, PageHeader } from '@/components/shared/page-parts'

export const metadata: Metadata = { title: 'Wishlist', robots: { index: false } }

export default function WishlistPage() {
  return (
    <>
      <PageHeader breadcrumbs={[{ label: 'Wishlist' }]} title="Your wishlist" description="Saved on this device. Sign in to keep your wishlist across devices once accounts are live." />
      <Container className="py-12 md:py-16">
        <WishlistView />
      </Container>
    </>
  )
}
