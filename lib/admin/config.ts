/** The admin area opens only when ADMIN_PATH, a long random word, is set. It is a secret on top of sign-in. */
export function adminSlug() {
  const slug = process.env.ADMIN_PATH?.trim().replace(/^\/+|\/+$/g, '')
  return slug && /^[A-Za-z0-9_-]{16,}$/.test(slug) ? slug : null
}


/** Server only: builds links inside the admin. */
export const adminHref = (sub = '') => `/${adminSlug() ?? 'admin'}${sub}`
