'use server'

import { redirect } from 'next/navigation'
import type { z } from 'zod'
import { adminHref } from '@/lib/admin/config'
import { endSession, startSession } from '@/lib/admin/session'
import { forgotPasswordSchema, loginSchema, resetPasswordSchema, toFieldErrors } from '@/schemas'
import type { ActionResult } from '@/services/actions'
import { apiRequest, BACKEND_UNAVAILABLE } from '@/services/api-client'

async function send<S extends z.ZodType>(schema: S, input: unknown, path: string, success: string): Promise<ActionResult> {
  const parsed = schema.safeParse(input)
  if (!parsed.success) return { ok: false, message: 'Please check the highlighted fields.', fieldErrors: toFieldErrors(parsed.error) }
  const result = await apiRequest(path, { method: 'POST', body: parsed.data })
  return result.ok ? { ok: true, message: success } : { ok: false, message: result.error ?? BACKEND_UNAVAILABLE }
}

export async function adminLogin(input: unknown): Promise<ActionResult> {
  const parsed = loginSchema.safeParse(input)
  if (!parsed.success) return { ok: false, message: 'Please check the highlighted fields.', fieldErrors: toFieldErrors(parsed.error) }
  const result = await apiRequest<{ token: string; expiresAt: string }>('/admin/auth/login', { method: 'POST', body: parsed.data })
  if (!result.ok || !result.data) return { ok: false, message: result.error ?? BACKEND_UNAVAILABLE }
  await startSession(result.data.token, result.data.expiresAt)
  redirect(adminHref())
}

export async function adminRequestPasswordReset(input: unknown) {
  return send(forgotPasswordSchema, input, '/admin/auth/password-reset', 'If an account exists for that email, you’ll receive a reset link shortly.')
}

export async function adminResetPassword(input: unknown) {
  return send(resetPasswordSchema, input, '/admin/auth/password-reset/confirm', 'Your password has been updated.')
}

export async function signOut() {
  await endSession()
  redirect(adminHref('/login'))
}
