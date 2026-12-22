import type { Metadata, Viewport } from 'next'
import { Cormorant_Garamond, DM_Sans } from 'next/font/google'
import { Analytics } from '@vercel/analytics/next'
import { Toaster } from '@/components/ui/sonner'
import { StoreProvider } from '@/hooks/use-store'
import { siteConfig } from '@/data/site'
import './globals.css'

const cormorant = Cormorant_Garamond({ subsets: ['latin'], weight: ['500', '600', '700'], variable: '--font-cormorant', display: 'swap' })
const dmSans = DM_Sans({ subsets: ['latin'], variable: '--font-dm-sans', display: 'swap' })

// Each page is built per request so its scripts can carry that request's code (see proxy.ts).
export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: { default: `${siteConfig.name} — ${siteConfig.tagline}`, template: `%s | ${siteConfig.name}` },
  description: siteConfig.description,
  openGraph: {
    type: 'website',
    siteName: siteConfig.name,
    title: siteConfig.name,
    description: siteConfig.description,
    images: [{ url: '/images/hero.png', width: 1344, height: 756, alt: 'A Cavalier King Charles Spaniel and a Shih Tzu resting together on a linen sofa' }],
  },
  twitter: { card: 'summary_large_image' },
  icons: { icon: '/icon-512.png', apple: '/apple-icon.png' },
}

export const viewport: Viewport = {
  themeColor: '#f8f5ee',
  width: 'device-width',
  initialScale: 1,
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en-US" className={`${cormorant.variable} ${dmSans.variable} bg-background`}>
      <body className="font-sans antialiased">
        <StoreProvider>
          {children}
          <Toaster position="bottom-right" />
        </StoreProvider>
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}
