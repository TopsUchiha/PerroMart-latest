'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useState } from 'react'
import { Loader2, Lock } from 'lucide-react'
import { FormStatus, TextField } from '@/components/forms/field'
import { EmptyState, linkButton } from '@/components/shared/page-parts'
import { useFormAction } from '@/hooks/use-form-action'
import { useStore } from '@/hooks/use-store'
import { deliveryMethods, deliveryPriceFor } from '@/lib/cart'
import { formatPrice } from '@/lib/format'
import { cn } from '@/lib/utils'
import { checkoutSchema } from '@/schemas'
import { createOrder } from '@/services/actions'
import { OrderSummary } from './cart-view'

function Step({ n, title, children }: { n: number; title: string; children: React.ReactNode }) {
  return (
    <fieldset className="flex flex-col gap-5 border-b border-border pb-10">
      <legend className="mb-5 flex items-center gap-3 font-serif text-2xl">
        <span aria-hidden className="inline-flex size-8 items-center justify-center rounded-full border border-foreground font-sans text-sm">
          {n}
        </span>
        {title}
      </legend>
      {children}
    </fieldset>
  )
}

function Choice({ name, value, checked, onChange, title, description, aside }: { name: string; value: string; checked: boolean; onChange: () => void; title: string; description: string; aside?: string }) {
  return (
    <label className={cn('flex cursor-pointer items-center gap-4 rounded-md border p-4 transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring', checked ? 'border-foreground bg-card' : 'border-border hover:border-foreground/40')}>
      <input type="radio" name={name} value={value} checked={checked} onChange={onChange} className="size-4 accent-primary" />
      <span className="flex flex-1 flex-col">
        <span className="text-sm font-medium">{title}</span>
        <span className="text-xs text-muted-foreground">{description}</span>
      </span>
      {aside && <span className="text-sm">{aside}</span>}
    </label>
  )
}

export function CheckoutForm() {
  const { ready, lines, totals } = useStore()
  const { errors, status, pending, submit } = useFormAction(checkoutSchema, createOrder)
  const [delivery, setDelivery] = useState('standard')
  const [payment, setPayment] = useState('card')

  if (!ready) return <div className="h-96 animate-pulse rounded-md bg-muted" aria-busy="true" aria-label="Loading checkout" />
  if (lines.length === 0)
    return (
      <EmptyState
        title="Your bag is empty"
        description="Add something to your bag before checking out."
        action={
          <Link href="/shop" className={linkButton.primary}>
            Go to the shop
          </Link>
        }
      />
    )

  const deliveryCost = deliveryPriceFor(delivery, totals.subtotal)

  return (
    <form
      noValidate
      className="grid gap-12 lg:grid-cols-[1fr_400px]"
      onSubmit={(e) => {
        e.preventDefault()
        const f = new FormData(e.currentTarget)
        const v = (k: string) => String(f.get(k) ?? '')
        submit({
          firstName: v('firstName'),
          lastName: v('lastName'),
          email: v('email'),
          phone: v('phone'),
          address: { line1: v('line1'), line2: v('line2'), city: v('city'), state: v('state'), postcode: v('postcode'), country: 'United States' },
          deliveryMethod: delivery,
          paymentMethod: payment,
          items: lines.map((l) => l.item),
        })
      }}
    >
      <div className="flex flex-col gap-10">
        <Step n={1} title="Contact">
          <div className="grid gap-5 sm:grid-cols-2">
            <TextField label="First name" name="firstName" autoComplete="given-name" required error={errors.firstName} />
            <TextField label="Last name" name="lastName" autoComplete="family-name" required error={errors.lastName} />
            <TextField label="Email" name="email" type="email" autoComplete="email" required error={errors.email} />
            <TextField label="Phone" name="phone" type="tel" autoComplete="tel" required error={errors.phone} />
          </div>
        </Step>
        <Step n={2} title="Delivery address">
          <TextField label="Address line 1" name="line1" autoComplete="address-line1" required error={errors['address.line1']} />
          <TextField label="Address line 2 (optional)" name="line2" autoComplete="address-line2" error={errors['address.line2']} />
          <div className="grid gap-5 sm:grid-cols-2">
            <TextField label="City" name="city" autoComplete="address-level2" required error={errors['address.city']} />
            <TextField label="State (e.g. OH)" name="state" autoComplete="address-level1" required error={errors['address.state']} />
            <TextField label="ZIP code" name="postcode" autoComplete="postal-code" required error={errors['address.postcode']} />
          </div>
          <p className="text-sm text-muted-foreground">We currently deliver within the United States.</p>
        </Step>
        <Step n={3} title="Delivery method">
          <div className="flex flex-col gap-3">
            {deliveryMethods.map((m) => {
              const price = deliveryPriceFor(m.id, totals.subtotal)
              return <Choice key={m.id} name="deliveryMethod" value={m.id} checked={delivery === m.id} onChange={() => setDelivery(m.id)} title={m.label} description={m.description} aside={price === 0 ? 'Free' : formatPrice(price)} />
            })}
          </div>
        </Step>
        <Step n={4} title="Payment">
          <div className="flex flex-col gap-3">
            <Choice name="paymentMethod" value="card" checked={payment === 'card'} onChange={() => setPayment('card')} title="Card" description="Pay securely with a debit or credit card" />
            <Choice name="paymentMethod" value="paypal" checked={payment === 'paypal'} onChange={() => setPayment('paypal')} title="PayPal" description="You'll be redirected to complete payment" />
          </div>
          <p className="flex items-start gap-2 text-sm leading-relaxed text-muted-foreground">
            <Lock className="mt-0.5 size-4 shrink-0" aria-hidden />
            Card details are entered on the payment provider&apos;s secure form and never stored by us. Payment is only confirmed once verified by the provider.
          </p>
        </Step>
      </div>

      <div className="flex flex-col gap-4 lg:sticky lg:top-32 lg:h-fit">
        <ul className="flex flex-col gap-4 rounded-md border border-border p-6">
          {lines.map(({ product, variant, item, lineTotal }) => (
            <li key={`${item.productId}-${item.variantId}`} className="flex items-center gap-4">
              <div className="relative size-16 shrink-0 overflow-hidden rounded-md bg-muted">
                <Image src={product.images[0] || '/placeholder.svg'} alt="" fill sizes="64px" className="object-cover" />
              </div>
              <div className="flex-1 text-sm">
                <p>{product.name}</p>
                <p className="text-muted-foreground">
                  {product.variants.length > 1 ? `${variant.label} · ` : ''}Qty {item.quantity}
                </p>
              </div>
              <p className="text-sm">{formatPrice(lineTotal)}</p>
            </li>
          ))}
        </ul>
        <OrderSummary delivery={deliveryCost}>
          <FormStatus status={status} />
          {errors.items && <p className="text-sm text-destructive">{errors.items}</p>}
          <button type="submit" disabled={pending} className="inline-flex h-12 items-center justify-center gap-2 rounded-md bg-primary px-7 text-sm font-medium text-primary-foreground hover:opacity-90 disabled:opacity-60">
            {pending && <Loader2 className="size-4 animate-spin" aria-hidden />}
            Place order
          </button>
          <p className="text-xs leading-relaxed text-muted-foreground">
            By placing your order you agree to our{' '}
            <Link href="/policies/terms" className="underline">
              terms
            </Link>{' '}
            and{' '}
            <Link href="/policies/privacy" className="underline">
              privacy policy
            </Link>
            .
          </p>
        </OrderSummary>
      </div>
    </form>
  )
}
