import pg from 'pg'

const url = process.env.DATABASE_URL
if (!url) throw new Error('Set DATABASE_URL. See server/env.example.')

export const pool = new pg.Pool({ connectionString: url, max: 10 })
pool.on('error', (error) => console.error('Database connection error:', error.message))

/** Always pass values as parameters, never inside the SQL text. */
export async function query<T extends pg.QueryResultRow = any>(sql: string, values: unknown[] = []) {
  return (await pool.query<T>(sql, values)).rows
}

export async function transaction<T>(work: (client: pg.PoolClient) => Promise<T>) {
  const client = await pool.connect()
  try {
    await client.query('BEGIN')
    const result = await work(client)
    await client.query('COMMIT')
    return result
  } catch (error) {
    await client.query('ROLLBACK')
    throw error
  } finally {
    client.release()
  }
}
