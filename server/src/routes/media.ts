import express, { Router } from 'express'
import type pg from 'pg'
import { z } from 'zod'
import { pool, query, transaction } from '../db.js'
import { ipLimit } from '../limits.js'
import { audit, can, HttpError, parse, requireAdmin } from '../http.js'

const guard = [requireAdmin, can('media:manage')]
const MAX_BYTES = 4 * 1024 * 1024

/** The file's first bytes decide its type; the sender's claim is not trusted. SVG is refused. */
function detectType(data: Buffer) {
  if (data.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))) return 'image/png'
  if (data[0] === 0xff && data[1] === 0xd8 && data[2] === 0xff) return 'image/jpeg'
  if (data.toString('ascii', 0, 4) === 'RIFF' && data.toString('ascii', 8, 12) === 'WEBP') return 'image/webp'
  throw new HttpError(422, 'Upload a PNG, JPEG or WebP picture')
}

const usedBy = (db: pg.Pool | pg.PoolClient, url: string) =>
  db.query(
    `SELECT 'breed' AS type, name FROM breeds WHERE image = $1 OR gallery ? $1
     UNION ALL SELECT 'puppy', name FROM puppies WHERE images ? $1
     UNION ALL SELECT 'category', name FROM categories WHERE image = $1
     UNION ALL SELECT 'product', name FROM products WHERE images ? $1
     UNION ALL SELECT 'content', key FROM content WHERE strpos(COALESCE(published::text,'') || COALESCE(draft::text,''), to_json($1::text)::text) > 0`,
    [url],
  ).then((r) => r.rows)

async function find(id: string) {
  const [row] = await query('SELECT id, url, alt, folder FROM media WHERE id = $1', [id])
  if (!row) throw new HttpError(404, 'Picture not found')
  return row
}

/** Public: uploaded pictures are shown on the website. */
export const mediaFiles = Router()
mediaFiles.get('/files/:id', ipLimit, async (req, res) => {
  const [row] = await query('SELECT data, mime_type FROM media WHERE id = $1 AND data IS NOT NULL', [req.params.id])
  if (!row) return void res.status(404).end()
  res.set({ 'content-type': row.mime_type, 'cache-control': 'public, max-age=31536000, immutable', 'cross-origin-resource-policy': 'cross-origin' }).send(row.data)
})

export const mediaRoutes = Router()

mediaRoutes.get('/media', ...guard, async (req, res) => {
  const search = parse(z.string().max(100), req.query.search ?? '')
  res.json(await query(
    `SELECT id, url, alt, folder, width, height, bytes, mime_type, created_at FROM media
     WHERE strpos(lower(url || ' ' || alt || ' ' || folder), lower($1)) > 0 ORDER BY created_at DESC, url`, [search]))
})
mediaRoutes.get('/media/:id/usage', ...guard, async (req, res) => {
  res.json(await usedBy(pool, (await find(String(req.params.id))).url))
})

// Send the picture itself as the request body.
mediaRoutes.post('/media', ...guard, express.raw({ type: 'image/*', limit: MAX_BYTES }), async (req, res) => {
  if (!Buffer.isBuffer(req.body) || !req.body.length) throw new HttpError(422, 'No picture received')
  const meta = parse(z.object({ alt: z.string().max(200).default(''), folder: z.string().max(60).default('general') }), req.query)
  const type = detectType(req.body)
  const [row] = await query(
    `WITH new AS (SELECT gen_random_uuid()::text AS id)
     INSERT INTO media (id, url, alt, folder, bytes, mime_type, data) SELECT id, '/files/' || id, $1, $2, $3, $4, $5 FROM new RETURNING id, url`,
    [meta.alt, meta.folder, req.body.length, type, req.body])
  await audit(res.locals.admin, 'media.uploaded', row.id)
  res.status(201).json(row)
})

mediaRoutes.patch('/media/:id', ...guard, async (req, res) => {
  const d = parse(z.object({ alt: z.string().max(200).optional(), folder: z.string().max(60).optional() }), req.body)
  const item = await find(String(req.params.id))
  await query('UPDATE media SET alt = COALESCE($2, alt), folder = COALESCE($3, folder) WHERE id = $1', [item.id, d.alt ?? null, d.folder ?? null])
  await audit(res.locals.admin, 'media.updated', item.id)
  res.json({ ok: true })
})

/** Swaps one picture for another everywhere it is used, including the website's original pictures. */
mediaRoutes.post('/media/:id/replace', ...guard, async (req, res) => {
  const { withId } = parse(z.object({ withId: z.string().max(64) }), req.body)
  const from = await find(String(req.params.id))
  const to = await find(withId)
  await transaction(async (db) => {
    const values = [from.url, to.url]
    await db.query('UPDATE breeds SET image = $2 WHERE image = $1', values)
    await db.query('UPDATE categories SET image = $2 WHERE image = $1', values)
    for (const [table, column] of [['breeds', 'gallery'], ['puppies', 'images'], ['products', 'images']])
      await db.query(`UPDATE ${table} SET ${column} = replace(${column}::text, to_json($1::text)::text, to_json($2::text)::text)::jsonb WHERE ${column} ? $1`, values)
    for (const column of ['published', 'draft'])
      await db.query(`UPDATE content SET ${column} = replace(${column}::text, to_json($1::text)::text, to_json($2::text)::text)::jsonb WHERE ${column} IS NOT NULL`, values)
    await audit(res.locals.admin, 'media.replaced', from.id, { with: to.id }, db)
  })
  res.json({ ok: true })
})

mediaRoutes.delete('/media/:id', ...guard, async (req, res) => {
  const item = await find(String(req.params.id))
  const used = await usedBy(pool, item.url)
  if (used.length) throw new HttpError(409, `This picture is still used by: ${used.map((u) => u.name).join(', ')}`)
  await query('DELETE FROM media WHERE id = $1', [item.id])
  await audit(res.locals.admin, 'media.deleted', item.id)
  res.json({ ok: true })
})
