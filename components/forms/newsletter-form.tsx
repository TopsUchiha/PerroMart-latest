'use client'

import { ArrowRight, Loader2 } from 'lucide-react'
import { FormStatus } from '@/components/forms/field'
import { formValues, useFormAction } from '@/hooks/use-form-action'
import { newsletterSchema } from '@/schemas'
import { subscribeNewsletter } from '@/services/actions'

export function NewsletterForm({ idPrefix }: { idPrefix: string }) {
  const { errors, status, pending, submit } = useFormAction(newsletterSchema, subscribeNewsletter)
  const id = `${idPrefix}-newsletter-email`

  return (
    <form
      noValidate
      className="flex w-full max-w-md flex-col gap-3"
      onSubmit={(e) => {
        e.preventDefault()
        const form = e.currentTarget
        submit(formValues(form), () => form.reset())
      }}
    >
      <div className="flex gap-2">
        <label htmlFor={id} className="sr-only">
          Email address
        </label>
        <input
          id={id}
          name="email"
          type="email"
          autoComplete="email"
          placeholder="Your email address"
          aria-invalid={Boolean(errors.email) || undefined}
          aria-describedby={errors.email ? `${id}-error` : undefined}
          className="min-w-0 h-11 flex-1 rounded-md border border-input bg-background px-3 text-sm outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/25 aria-invalid:border-destructive"
        />
        <button
          type="submit"
          disabled={pending}
          className="inline-flex h-11 items-center gap-2 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-60"
        >
          {pending ? <Loader2 className="size-4 animate-spin" aria-hidden /> : <ArrowRight className="size-4" aria-hidden />}
          <span>Subscribe</span>
        </button>
      </div>
      {errors.email && (
        <p id={`${id}-error`} className="text-xs text-destructive">
          {errors.email}
        </p>
      )}
      <FormStatus status={status} />
      <p className="text-xs text-muted-foreground">
        By subscribing you agree to our <a href="/policies/privacy" className="underline underline-offset-2">privacy policy</a>. Unsubscribe at any time.
      </p>
    </form>
  )
}
