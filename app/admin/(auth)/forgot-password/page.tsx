import type { Metadata } from 'next'
import Link from 'next/link'
import { ForgotPasswordForm } from '@/components/admin/auth-forms'

export const metadata: Metadata = { title: 'Forgot password' }

export default function Page() {
  return (
    <>
      <h1 className="text-lg font-semibold">Forgot password</h1>
      <p className="text-sm text-muted-foreground">Enter your staff email to receive a reset link.</p>
      <ForgotPasswordForm />
      <Link href="/admin/login" className="text-center text-sm underline underline-offset-4">Back to sign in</Link>
    </>
  )
}
