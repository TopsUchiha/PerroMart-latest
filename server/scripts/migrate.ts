import { readdir, readFile } from 'node:fs/promises'
import { pool, transaction } from '../src/db.ts'

const folder = new URL('../migrations/', import.meta.url)
await pool.query('CREATE TABLE IF NOT EXISTS schema_migrations (name text PRIMARY KEY, applied_at timestamptz NOT NULL DEFAULT now())')
for (const name of (await readdir(folder)).filter((f) => f.endsWith('.sql')).sort()) {
  const done = await pool.query('SELECT 1 FROM schema_migrations WHERE name = $1', [name])
  if (done.rowCount) continue
  const sql = await readFile(new URL(name, folder), 'utf8')
  await transaction(async (db) => {
    await db.query(sql)
    await db.query('INSERT INTO schema_migrations (name) VALUES ($1)', [name])
  })
  console.log(`Applied ${name}`)
}
console.log('Database is up to date.')
await pool.end()
