'use client'

import { Loader2 } from 'lucide-react'
import { FormStatus, SelectField, TextAreaField, TextField } from '@/components/forms/field'
import { formValues, useFormAction } from '@/hooks/use-form-action'
import { puppyEnquirySchema } from '@/schemas'
import { submitPuppyEnquiry } from '@/services/actions'

export function PuppyEnquiryForm({ puppies, defaultPuppyId }: { puppies: { id: string; label: string }[]; defaultPuppyId?: string }) {
  const { errors, status, pending, submit } = useFormAction(puppyEnquirySchema, submitPuppyEnquiry)

  return (
    <form
      noValidate
      className="flex flex-col gap-5"
      onSubmit={(e) => {
        e.preventDefault()
        const form = e.currentTarget
        submit(formValues(form), () => form.reset())
      }}
    >
      <TextField label="Full name" name="name" autoComplete="name" required error={errors.name} />
      <div className="grid gap-5 sm:grid-cols-2">
        <TextField label="Email" name="email" type="email" autoComplete="email" required error={errors.email} />
        <TextField label="Phone" name="phone" type="tel" autoComplete="tel" required error={errors.phone} />
      </div>
      <SelectField label="Puppy" name="puppyId" defaultValue={defaultPuppyId ?? ''} required error={errors.puppyId}>
        <option value="" disabled>
          Choose a puppy
        </option>
        {puppies.map((p) => (
          <option key={p.id} value={p.id}>
            {p.label}
          </option>
        ))}
      </SelectField>
      <TextAreaField label="Your message" name="message" required hint="Tell us a little about your home and any questions you have." error={errors.message} />
      <FormStatus status={status} />
      <button
        type="submit"
        disabled={pending}
        className="inline-flex h-12 items-center justify-center gap-2 rounded-md bg-primary px-7 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-60"
      >
        {pending && <Loader2 className="size-4 animate-spin" aria-hidden />}
        Send enquiry
      </button>
      <p className="text-xs leading-relaxed text-muted-foreground">An enquiry does not reserve a puppy. We use your details only to respond to you, in line with our privacy policy.</p>
    </form>
  )
}
