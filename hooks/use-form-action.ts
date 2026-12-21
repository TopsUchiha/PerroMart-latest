'use client'

import { useState, useTransition } from 'react'
import type { z } from 'zod'
import { toFieldErrors, type FieldErrors } from '@/schemas'
import type { ActionResult } from '@/services/actions'

/** Validates on the client for instant feedback, then defers to the server action, which validates again. */
export function useFormAction<S extends z.ZodType>(schema: S, action: (input: unknown) => Promise<ActionResult>) {
  const [errors, setErrors] = useState<FieldErrors>({})
  const [status, setStatus] = useState<{ ok: boolean; message: string } | null>(null)
  const [pending, startTransition] = useTransition()

  function submit(values: unknown, onSuccess?: () => void) {
    const parsed = schema.safeParse(values)
    if (!parsed.success) {
      setErrors(toFieldErrors(parsed.error))
      setStatus({ ok: false, message: 'Please check the highlighted fields.' })
      return
    }
    setErrors({})
    setStatus(null)
    startTransition(async () => {
      const result = await action(parsed.data)
      setErrors(result.fieldErrors ?? {})
      setStatus({ ok: result.ok, message: result.message })
      if (result.ok) onSuccess?.()
    })
  }

  return { errors, status, pending, submit }
}

export function formValues(form: HTMLFormElement) {
  return Object.fromEntries(new FormData(form).entries()) as Record<string, string>
}
