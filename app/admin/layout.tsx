import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { isAdminDemoEnabled } from '@/lib/admin/config'

export const metadata: Metadata = {
  title: { default: 'Admin', template: '%s | PerroMart Admin' },
  robots: { index: false, follow: false },
}

export const dynamic = 'force-dynamic'

export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  if (!isAdminDemoEnabled()) notFound()
  return children
}
