'use server'

import { redirect } from 'next/navigation'
import type { z } from 'zod'
import { adminHref } from '@/lib/admin/config'
import { endSession, startDemoSession } from '@/lib/admin/session'
import { forgotPasswordSchema, loginSchema, resetPasswordSchema, toFieldErrors } from '@/schemas'
import type { ActionResult } from '@/services/actions'
import { apiRequest, BACKEND_UNAVAILABLE } from '@/services/api-client'

async function send<S extends z.ZodType>(schema: S, input: unknown, path: string): Promise<ActionResult> {
  const parsed = schema.safeParse(input)
  if (!parsed.success) return { ok: false, message: 'Please check the highlighted fields.', fieldErrors: toFieldErrors(parsed.error) }
  const result = await apiRequest(path, { method: 'POST', body: parsed.data })
  return { ok: false, message: result.error ?? BACKEND_UNAVAILABLE }
}

/** Never reports success: real sessions are not implemented until the backend can verify credentials. */
export async function adminLogin(input: unknown) {
  return send(loginSchema, input, '/admin/auth/login')
}

export async function adminRequestPasswordReset(input: unknown) {
  return send(forgotPasswordSchema, input, '/admin/auth/password-reset')
}

export async function adminResetPassword(input: unknown) {
  return send(resetPasswordSchema, input, '/admin/auth/password-reset/confirm')
}

export async function enterDemo(formData: FormData) {
  const ok = await startDemoSession(String(formData.get('role') ?? ''))
  redirect(ok ? adminHref() : adminHref('/login'))
}

export async function signOut() {
  await endSession()
  redirect(adminHref('/login'))
}
