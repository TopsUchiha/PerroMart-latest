import type { Metadata } from 'next'
import { CheckoutForm } from '@/components/cart/checkout-form'
import { Breadcrumbs, Container } from '@/components/shared/page-parts'

export const metadata: Metadata = { title: 'Checkout', robots: { index: false } }

export default function CheckoutPage() {
  return (
    <Container className="flex flex-col gap-8 py-10 md:py-14">
      <Breadcrumbs items={[{ label: 'Your bag', href: '/cart' }, { label: 'Checkout' }]} />
      <h1 className="font-serif text-4xl font-medium md:text-5xl">Checkout</h1>
      <CheckoutForm />
    </Container>
  )
}
