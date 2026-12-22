import type { Request } from 'express'
import { ipKeyGenerator, rateLimit } from 'express-rate-limit'
import { SharedStore } from './rate-store.js'

/** Every request arrives from the website's servers, so limit by the visitor address it forwards. */
const visitor = (req: Request) => ipKeyGenerator(req.get('x-client-ip') || req.ip || 'unknown')

const limit = (minutes: number, max: number, keyGenerator?: (req: Request) => string, shared?: string) =>
  rateLimit({ windowMs: minutes * 60_000, limit: max, standardHeaders: true, legacyHeaders: false, ...(keyGenerator ? { keyGenerator } : {}), ...(shared ? { store: new SharedStore(shared), passOnStoreError: true } : {}) })

export const ipLimit = limit(1, 300)
export const visitorLimit = limit(1, 300, visitor)
export const formLimit = limit(10, 10, visitor, 'form:')
export const orderLimit = limit(10, 10, visitor, 'order:')
export const loginLimit = limit(15, 10, visitor, 'login:')
export const resetLimit = limit(15, 5, visitor, 'reset:')
