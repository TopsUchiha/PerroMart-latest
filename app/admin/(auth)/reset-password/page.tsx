import type { Metadata } from 'next'
import { adminHref } from '@/lib/admin/config'
import Link from 'next/link'
import { ResetPasswordForm } from '@/components/admin/auth-forms'

export const metadata: Metadata = { title: 'Reset password', referrer: 'no-referrer' }

export default async function Page({ searchParams }: { searchParams: Promise<{ token?: string | string[] }> }) {
  const { token } = await searchParams
  return (
    <>
      <h1 className="text-lg font-semibold">Reset password</h1>
      <ResetPasswordForm token={typeof token === 'string' ? token : ''} />
      <Link href={adminHref('/login')} className="text-center text-sm underline underline-offset-4">Back to sign in</Link>
    </>
  )
}
