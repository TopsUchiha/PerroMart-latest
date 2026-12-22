'use server'

import { loadCatalog } from '@/services/live-catalog'
import type { z } from 'zod'
import {
  checkoutSchema,
  contactSchema,
  forgotPasswordSchema,
  loginSchema,
  newsletterSchema,
  puppyEnquirySchema,
  registerSchema,
  resetPasswordSchema,
  toFieldErrors,
  type FieldErrors,
} from '@/schemas'
import { apiRequest } from '@/services/api-client'
import { catalog } from '@/services/catalog'

export interface ActionResult {
  ok: boolean
  message: string
  fieldErrors?: FieldErrors
}

async function validateAndSend<S extends z.ZodType>(schema: S, input: unknown, path: string, successMessage: string): Promise<ActionResult> {
  const parsed = schema.safeParse(input)
  if (!parsed.success) {
    return { ok: false, message: 'Please check the highlighted fields.', fieldErrors: toFieldErrors(parsed.error) }
  }
  const result = await apiRequest(path, { method: 'POST', body: parsed.data })
  if (!result.ok) return { ok: false, message: result.error ?? 'Something went wrong.' }
  return { ok: true, message: successMessage }
}

export async function subscribeNewsletter(input: unknown) {
  return validateAndSend(newsletterSchema, input, '/newsletter/subscriptions', 'Thank you for subscribing.')
}

export async function submitPuppyEnquiry(input: unknown) {
  const parsed = puppyEnquirySchema.safeParse(input)
  if (parsed.success) {
    await loadCatalog()
    const puppy = catalog.puppies().find((p) => p.id === parsed.data.puppyId)
    if (!puppy) return { ok: false, message: 'Please check the highlighted fields.', fieldErrors: { puppyId: 'Please choose a puppy from the list' } }
  }
  return validateAndSend(puppyEnquirySchema, input, '/puppy-enquiries', 'Thank you. Our team will be in touch about your enquiry.')
}

export async function submitContact(input: unknown) {
  return validateAndSend(contactSchema, input, '/contact-messages', 'Thank you. We’ll reply as soon as we can.')
}

export async function login(input: unknown) {
  return validateAndSend(loginSchema, input, '/auth/login', 'Signed in.')
}

export async function register(input: unknown) {
  return validateAndSend(registerSchema, input, '/auth/register', 'Account created. Please check your email to verify your address.')
}

export async function requestPasswordReset(input: unknown) {
  return validateAndSend(forgotPasswordSchema, input, '/auth/password-reset', 'If an account exists for that email, you’ll receive a reset link shortly.')
}

export async function resetPassword(input: unknown) {
  return validateAndSend(resetPasswordSchema, input, '/auth/password-reset/confirm', 'Your password has been updated.')
}

/** Order creation and payment verification belong to the backend; the client total is never trusted. */
export async function createOrder(input: unknown) {
  return validateAndSend(checkoutSchema, input, '/orders', 'Order received.')
}

export async function submitAdminChange(entity: string, input: unknown): Promise<ActionResult> {
  void input
  return {
    ok: false,
    message: `Changes to ${entity} cannot be saved until the secure admin backend, with server-side authentication and role checks, is connected.`,
  }
}
