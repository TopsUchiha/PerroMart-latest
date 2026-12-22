'use client'

import Link from 'next/link'
import { FormStatus, TextField } from '@/components/forms/field'
import { formValues, useFormAction } from '@/hooks/use-form-action'
import { forgotPasswordSchema, loginSchema, resetPasswordSchema } from '@/schemas'
import { adminLogin, adminRequestPasswordReset, adminResetPassword } from '@/services/admin/auth'

export const adminButton =
  'inline-flex h-11 w-full items-center justify-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:opacity-60'

export function LoginForm({ forgotHref }: { forgotHref: string }) {
  const { errors, status, pending, submit } = useFormAction(loginSchema, adminLogin)
  return (
    <form noValidate className="flex flex-col gap-4" onSubmit={(e) => { e.preventDefault(); submit(formValues(e.currentTarget)) }}>
      <TextField label="Email" name="email" type="email" autoComplete="username" error={errors.email} />
      <TextField label="Password" name="password" type="password" autoComplete="current-password" error={errors.password} />
      <FormStatus status={status} />
      <button type="submit" disabled={pending} className={adminButton}>{pending ? 'Signing in…' : 'Sign in'}</button>
      <Link href={forgotHref} className="text-center text-sm text-muted-foreground underline underline-offset-4">Forgot password?</Link>
    </form>
  )
}

export function ForgotPasswordForm() {
  const { errors, status, pending, submit } = useFormAction(forgotPasswordSchema, adminRequestPasswordReset)
  return (
    <form noValidate className="flex flex-col gap-4" onSubmit={(e) => { e.preventDefault(); submit(formValues(e.currentTarget)) }}>
      <TextField label="Email" name="email" type="email" autoComplete="username" error={errors.email} />
      <FormStatus status={status} />
      <button type="submit" disabled={pending} className={adminButton}>{pending ? 'Sending…' : 'Send reset link'}</button>
    </form>
  )
}

export function ResetPasswordForm({ token }: { token: string }) {
  const { errors, status, pending, submit } = useFormAction(resetPasswordSchema, adminResetPassword)
  return (
    <form noValidate className="flex flex-col gap-4" onSubmit={(e) => { e.preventDefault(); submit(formValues(e.currentTarget)) }}>
      <input type="hidden" name="token" value={token} />
      <TextField label="New password" name="password" type="password" autoComplete="new-password" hint="At least 10 characters, with a letter and a number." error={errors.password} />
      <TextField label="Confirm password" name="confirmPassword" type="password" autoComplete="new-password" error={errors.confirmPassword} />
      {errors.token && <p role="alert" className="text-sm text-destructive">{errors.token}</p>}
      <FormStatus status={status} />
      <button type="submit" disabled={pending} className={adminButton}>{pending ? 'Saving…' : 'Set new password'}</button>
    </form>
  )
}
