import 'server-only'
import { headers } from 'next/headers'
import type { ServiceResult } from '@/types'

/**
 * Centralised, server-only gateway to the future Node.js / Express backend.
 * The base URL and service token are read on the server and never sent to the browser.
 * Until BACKEND_API_URL is configured every call fails closed with a clear message.
 */
const config = {
  baseUrl: process.env.BACKEND_API_URL,
  serviceToken: process.env.BACKEND_SERVICE_TOKEN,
  timeoutMs: 10_000,
}

export const BACKEND_UNAVAILABLE =
  'This feature is not connected to our secure backend yet, so nothing has been sent or saved.'

export function isBackendConfigured() {
  return Boolean(config.baseUrl)
}

export async function apiRequest<T>(path: string, init: { method: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'; body?: unknown; session?: string }): Promise<ServiceResult<T>> {
  if (!config.baseUrl) return { ok: false, error: BACKEND_UNAVAILABLE }

  // Vercel sets this header itself, so a visitor cannot forge it.
  const clientIp = (await headers()).get('x-forwarded-for')?.split(',')[0]?.trim()

  try {
    const res = await fetch(new URL(path, config.baseUrl), {
      method: init.method,
      headers: {
        'Content-Type': 'application/json',
        ...(init.session ? { 'x-admin-session': init.session } : {}),
        ...(clientIp ? { 'x-client-ip': clientIp } : {}),
        ...(config.serviceToken ? { Authorization: `Bearer ${config.serviceToken}` } : {}),
      },
      body: init.body ? JSON.stringify(init.body) : undefined,
      signal: AbortSignal.timeout(config.timeoutMs),
      cache: 'no-store',
    })
    if (res.status === 404) return { ok: false, error: BACKEND_UNAVAILABLE } // not built yet, e.g. checkout
    if (res.status === 401 && path === '/admin/auth/login') return { ok: false, error: 'Email or password is incorrect, or the account is temporarily locked' }
    if (res.status === 429) return { ok: false, error: 'Too many attempts. Please wait a few minutes and try again.' }
    if (!res.ok) return { ok: false, error: 'Something went wrong. Please try again shortly.' }
    return { ok: true, data: (await res.json()) as T }
  } catch {
    return { ok: false, error: 'We could not reach our servers. Please try again shortly.' }
  }
}
