import { NextResponse, type NextRequest } from 'next/server'
import { adminSlug } from '@/lib/admin/config'

const backend = () => {
  try {
    return new URL(process.env.BACKEND_API_URL ?? '').origin
  } catch {
    return ''
  }
}

/** Only scripts carrying this request's one-time code may run, so injected code is refused. */
const contentPolicy = (nonce: string, https: boolean) =>
  [
    "default-src 'self'",
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'${process.env.NODE_ENV === 'development' ? " 'unsafe-eval'" : ''}`,
    "style-src 'self' 'unsafe-inline'",
    `img-src 'self' data: blob: ${backend()}`,
    "font-src 'self'",
    "connect-src 'self'",
    "object-src 'none'",
    "frame-src 'none'",
    "frame-ancestors 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    ...(https ? ['upgrade-insecure-requests'] : []),
  ].join('; ')

export function proxy(request: NextRequest) {
  const policy = contentPolicy(btoa(crypto.randomUUID()), request.nextUrl.protocol === 'https:')
  const headers = new Headers(request.headers)
  headers.set('Content-Security-Policy', policy)
  const forward = { request: { headers } }
  const secured = (response: NextResponse) => {
    response.headers.set('Content-Security-Policy', policy)
    return response
  }
  const { pathname } = request.nextUrl
  // Rewriting to a path that does not exist serves the ordinary "not found" page.
  const notAvailable = () => secured(NextResponse.rewrite(new URL('/_not-available', request.url), forward))

  // The guessable address never works.
  if (pathname === '/admin' || pathname.startsWith('/admin/')) return notAvailable()

  const slug = adminSlug()
  if (!slug || (pathname !== `/${slug}` && !pathname.startsWith(`/${slug}/`))) return secured(NextResponse.next(forward))

  const url = request.nextUrl.clone()
  url.pathname = `/admin${pathname.slice(slug.length + 1)}`
  const response = secured(NextResponse.rewrite(url, forward))
  response.headers.set('X-Robots-Tag', 'noindex, nofollow')
  response.headers.set('Referrer-Policy', 'no-referrer')
  response.headers.set('Cache-Control', 'no-store')
  return response
}

export const config = { matcher: ['/((?!_next/static|_next/image|images/).*)'] }
