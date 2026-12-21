import type { Metadata } from 'next'
import { CartView } from '@/components/cart/cart-view'
import { Breadcrumbs, Container } from '@/components/shared/page-parts'

export const metadata: Metadata = { title: 'Your bag', robots: { index: false } }

export default function CartPage() {
  return (
    <Container className="flex flex-col gap-8 py-10 md:py-14">
      <Breadcrumbs items={[{ label: 'Your bag' }]} />
      <h1 className="font-serif text-4xl font-medium md:text-5xl">Your bag</h1>
      <CartView />
    </Container>
  )
}
