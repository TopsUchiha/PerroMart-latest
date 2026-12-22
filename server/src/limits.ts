import type { Request } from 'express'
import { ipKeyGenerator, rateLimit } from 'express-rate-limit'

/** Every request arrives from the website's servers, so limit by the visitor address it forwards. */
const visitor = (req: Request) => ipKeyGenerator(req.get('x-client-ip') || req.ip || 'unknown')

const limit = (minutes: number, max: number, keyGenerator?: (req: Request) => string) =>
  rateLimit({ windowMs: minutes * 60_000, limit: max, standardHeaders: true, legacyHeaders: false, ...(keyGenerator ? { keyGenerator } : {}) })

export const ipLimit = limit(1, 300)
export const visitorLimit = limit(1, 300, visitor)
export const formLimit = limit(10, 10, visitor)
export const orderLimit = limit(10, 10, visitor)
export const loginLimit = limit(15, 10, visitor)
export const resetLimit = limit(15, 5, visitor)
