import 'server-only'
import { adminHref } from '@/lib/admin/config'
import { sectionHref, sectionsFor } from '@/lib/admin/navigation'
import type { Permission } from '@/types'

export interface SearchEntry {
  type: string
  label: string
  detail: string
  href: string
}

/** Only records the role may see are ever sent to the browser. */
export function searchIndexFor(permissions: Permission[]): SearchEntry[] {
  return [
    ...sectionsFor(permissions).map((s) => ({ type: 'Page', label: s.label, detail: s.description, href: sectionHref(adminHref(), s.slug) })),
  ]
}
