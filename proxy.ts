import { NextResponse, type NextRequest } from 'next/server'
import { isAdminDemoEnabled } from '@/lib/admin/config'

export function proxy(request: NextRequest) {
  // Rewriting to a path that does not exist serves the ordinary "not found" page.
  if (!isAdminDemoEnabled()) return NextResponse.rewrite(new URL('/_not-available', request.url))
  return NextResponse.next()
}

export const config = { matcher: ['/admin/:path*'] }
