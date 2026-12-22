/** The admin area opens only when ADMIN_PATH, a long random word, is set. It is a secret on top of sign-in. */
export function adminSlug() {
  const slug = process.env.ADMIN_PATH?.trim().replace(/^\/+|\/+$/g, '')
  return slug && /^[A-Za-z0-9_-]{16,}$/.test(slug) ? slug : null
}


/** "__Host-" makes browsers accept it only over HTTPS, from this exact site, never from a subdomain. */
export const SESSION_COOKIE = process.env.NODE_ENV === 'production' ? '__Host-pm_admin' : 'pm_admin'

/** Server only: builds links inside the admin. */
export const adminHref = (sub = '') => `/${adminSlug() ?? 'admin'}${sub}`
