import express, { type NextFunction, type Request, type Response } from 'express'
import helmet from 'helmet'
import { query } from './db.js'
import { HttpError, requireService } from './http.js'
import { formLimit, ipLimit, orderLimit, visitorLimit } from './limits.js'
import { adminRoutes } from './routes/admin.js'
import { authRoutes } from './routes/auth.js'
import { catalogRoutes, storefrontRoutes } from './routes/catalog.js'
import { manageRoutes } from './routes/manage.js'
import { mediaFiles, mediaRoutes } from './routes/media.js'
import { checkoutRoutes, orderRoutes } from './routes/orders.js'
import { publicRoutes } from './routes/public.js'

export const app = express()
app.set('trust proxy', 1)
app.use(helmet())

app.get('/health', ipLimit, async (_req, res) => {
  await query('SELECT 1')
  res.json({ ok: true })
})

app.use(mediaFiles)
app.use(requireService)
// Only trusted from here on: the website has proved itself and tells us who the visitor is.
app.use(visitorLimit)
app.post(['/newsletter/subscriptions', '/contact-messages', '/puppy-enquiries', '/reviews'], formLimit)
app.post('/orders', orderLimit)
app.use(express.json({ limit: '200kb' }))
app.use('/admin/auth', authRoutes)
// Each route below checks the staff session and permission itself.
app.use('/admin', catalogRoutes, mediaRoutes, orderRoutes, manageRoutes, adminRoutes)
app.use(publicRoutes, storefrontRoutes, checkoutRoutes)

app.use((_req, _res) => {
  throw new HttpError(404, 'Not found')
})

app.use((error: unknown, _req: Request, res: Response, _next: NextFunction) => {
  // Database rule violations become clear messages.
  const conflicts: Record<string, [number, string]> = { '23505': [409, 'That web address, SKU or name is already in use'], '23503': [409, 'This refers to something missing, or other records still depend on it'], '23514': [422, 'That value is not allowed'] }
  const conflict = conflicts[(error as { code?: string })?.code ?? '']
  if (conflict) error = new HttpError(...conflict)
  const status = error instanceof HttpError ? error.status : ((error as { status?: number })?.status ?? 500)
  // Details of unexpected failures stay in the server log.
  if (status >= 500) console.error(error)
  res.status(status).json({ error: error instanceof HttpError ? error.message : status >= 500 ? 'Something went wrong' : 'Invalid request' })
})

// Vercel runs the app from this export.
export default app
