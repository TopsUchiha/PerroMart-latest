import type { Metadata } from 'next'
import { adminHref } from '@/lib/admin/config'
import Link from 'next/link'
import { adminButton } from '@/components/admin/auth-forms'

export const metadata: Metadata = { title: 'No access' }

export default function Page() {
  return (
    <>
      <h1 className="text-lg font-semibold">You don&apos;t have access to this page</h1>
      <p className="text-sm text-muted-foreground">Your role does not include this area. Ask a Super Administrator if you need it.</p>
      <Link href={adminHref()} className={adminButton}>Back to overview</Link>
    </>
  )
}
