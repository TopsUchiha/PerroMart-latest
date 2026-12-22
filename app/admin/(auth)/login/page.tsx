import type { Metadata } from 'next'
import { adminHref } from '@/lib/admin/config'
import { LoginForm } from '@/components/admin/auth-forms'

export const metadata: Metadata = { title: 'Sign in' }

export default function AdminLoginPage() {
  return (
    <>
      <h1 className="text-lg font-semibold">Sign in</h1>
      <LoginForm forgotHref={adminHref('/forgot-password')} />
    </>
  )
}
