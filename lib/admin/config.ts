/**
 * The admin area opens only when BOTH settings exist on the server:
 *   ADMIN_PATH       a long random word that replaces "admin" in the address
 *   ADMIN_DEMO_MODE  "true" (there is no real sign-in yet)
 * The address is a secret on top of sign-in, not a substitute for it. Keep it out of the code.
 */
export function adminSlug() {
  const slug = process.env.ADMIN_PATH?.trim().replace(/^\/+|\/+$/g, '')
  return slug && /^[A-Za-z0-9_-]{16,}$/.test(slug) ? slug : null
}

export const isAdminDemoEnabled = () => process.env.ADMIN_DEMO_MODE === 'true' && adminSlug() !== null

/** Server only: builds links inside the admin. */
export const adminHref = (sub = '') => `/${adminSlug() ?? 'admin'}${sub}`
