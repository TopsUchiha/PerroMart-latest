import express, { type NextFunction, type Request, type Response } from 'express'
import { rateLimit } from 'express-rate-limit'
import helmet from 'helmet'
import { query } from './db.ts'
import { HttpError, requireService } from './http.ts'
import { adminRoutes } from './routes/admin.ts'
import { authRoutes } from './routes/auth.ts'
import { publicRoutes } from './routes/public.ts'

export const app = express()
app.set('trust proxy', 1)
app.use(helmet())
app.use(rateLimit({ windowMs: 60_000, limit: 600, standardHeaders: true, legacyHeaders: false }))

app.get('/health', async (_req, res) => {
  await query('SELECT 1')
  res.json({ ok: true })
})

app.use(requireService)
app.use(express.json({ limit: '50kb' }))
app.use('/admin/auth', authRoutes)
app.use('/admin', adminRoutes)
app.use(publicRoutes)

app.use((_req, _res) => {
  throw new HttpError(404, 'Not found')
})

app.use((error: unknown, _req: Request, res: Response, _next: NextFunction) => {
  const status = error instanceof HttpError ? error.status : ((error as { status?: number })?.status ?? 500)
  // Details of unexpected failures stay in the server log.
  if (status >= 500) console.error(error)
  res.status(status).json({ error: error instanceof HttpError ? error.message : status >= 500 ? 'Something went wrong' : 'Invalid request' })
})
