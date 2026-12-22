import type { Options, Store } from 'express-rate-limit'
import { query } from './db.js'

let ready: Promise<unknown> | undefined
// Created on first use, so a deployment that does not run migrations still gets it.
const table = () => (ready ??= query('CREATE TABLE IF NOT EXISTS rate_limits (key text PRIMARY KEY, hits int NOT NULL, reset_at timestamptz NOT NULL)').catch(() => (ready = undefined)))

/** Counts requests in the database, so every server instance enforces the same limit. */
export class SharedStore implements Store {
  localKeys = false
  prefix: string
  private windowMs = 60_000

  constructor(prefix: string) {
    this.prefix = prefix
  }

  init(options: Options) {
    this.windowMs = options.windowMs
  }

  async increment(key: string) {
    await table()
    const [row] = await query(
      `INSERT INTO rate_limits AS r (key, hits, reset_at) VALUES ($1, 1, now() + $2 * interval '1 millisecond')
       ON CONFLICT (key) DO UPDATE SET hits = CASE WHEN r.reset_at <= now() THEN 1 ELSE r.hits + 1 END,
         reset_at = CASE WHEN r.reset_at <= now() THEN excluded.reset_at ELSE r.reset_at END
       RETURNING hits, reset_at`,
      [this.prefix + key, this.windowMs],
    )
    if (Math.random() < 0.02) await query('DELETE FROM rate_limits WHERE reset_at < now()')
    return { totalHits: row.hits as number, resetTime: row.reset_at as Date }
  }

  async decrement(key: string) {
    await query('UPDATE rate_limits SET hits = greatest(hits - 1, 0) WHERE key = $1', [this.prefix + key])
  }

  async resetKey(key: string) {
    await query('DELETE FROM rate_limits WHERE key = $1', [this.prefix + key])
  }
}
