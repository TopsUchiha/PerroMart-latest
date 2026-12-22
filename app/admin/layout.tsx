import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { adminSlug } from '@/lib/admin/config'

export const metadata: Metadata = {
  title: { default: 'Admin', template: '%s | PerroMart Admin' },
  robots: { index: false, follow: false },
}

export const dynamic = 'force-dynamic'

export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  if (!adminSlug()) notFound()
  return children
}
