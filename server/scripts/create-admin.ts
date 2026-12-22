/**
 * Creates a Super Administrator, or resets the password of an existing account.
 *   npm run create-admin -- you@example.com First Last
 */
import { randomBytes } from 'node:crypto'
import { pool, transaction } from '../src/db.ts'
import { audit } from '../src/http.ts'
import { hashPassword } from '../src/passwords.ts'

const [email, firstName, lastName] = process.argv.slice(2)
if (!email?.includes('@') || !firstName || !lastName) {
  console.error('Usage: npm run create-admin -- you@example.com First Last')
  process.exit(1)
}
const password = `${randomBytes(15).toString('base64url')}7a`
const hash = await hashPassword(password)

await transaction(async (db) => {
  const existing = await db.query('UPDATE admins SET password_hash = $2, status = \'active\', failed_logins = 0, locked_until = NULL WHERE lower(email) = lower($1) RETURNING id, role', [email, hash])
  const row = existing.rows[0] ?? (await db.query("INSERT INTO admins (email,first_name,last_name,role,password_hash) VALUES (lower($1),$2,$3,'super_admin',$4) RETURNING id, role", [email, firstName, lastName, hash])).rows[0]
  await db.query('DELETE FROM admin_sessions WHERE admin_id = $1', [row.id])
  await audit(null, existing.rowCount ? 'staff.password_reset_by_console' : 'staff.created_by_console', row.id, { role: row.role }, db)
})
console.log(`\nAccount ready for ${email}\nPassword (shown once, store it in a password manager):\n\n  ${password}\n`)
await pool.end()
