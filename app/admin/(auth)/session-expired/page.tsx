import type { Metadata } from 'next'
import Link from 'next/link'
import { adminButton } from '@/components/admin/auth-forms'

export const metadata: Metadata = { title: 'Session expired' }

export default function Page() {
  return (
    <>
      <h1 className="text-lg font-semibold">Your session has expired</h1>
      <p className="text-sm text-muted-foreground">Sign in again to continue.</p>
      <Link href="/admin/login" className={adminButton}>Sign in</Link>
    </>
  )
}
