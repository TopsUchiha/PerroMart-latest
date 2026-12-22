import { NextResponse, type NextRequest } from 'next/server'
import { adminSlug, isAdminDemoEnabled } from '@/lib/admin/config'

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl
  // Rewriting to a path that does not exist serves the ordinary "not found" page.
  const notAvailable = () => NextResponse.rewrite(new URL('/_not-available', request.url))

  // The guessable address never works.
  if (pathname === '/admin' || pathname.startsWith('/admin/')) return notAvailable()

  const slug = adminSlug()
  if (!slug || (pathname !== `/${slug}` && !pathname.startsWith(`/${slug}/`))) return NextResponse.next()
  if (!isAdminDemoEnabled()) return notAvailable()

  const url = request.nextUrl.clone()
  url.pathname = `/admin${pathname.slice(slug.length + 1)}`
  const response = NextResponse.rewrite(url)
  response.headers.set('X-Robots-Tag', 'noindex, nofollow')
  response.headers.set('Referrer-Policy', 'no-referrer')
  response.headers.set('Cache-Control', 'no-store')
  return response
}

export const config = { matcher: ['/((?!_next/static|_next/image|images/).*)'] }
