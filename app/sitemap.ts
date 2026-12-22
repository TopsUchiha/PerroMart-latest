import { loadCatalog } from '@/services/live-catalog'
import type { MetadataRoute } from 'next'
import { policies } from '@/data/policies'
import { siteConfig } from '@/data/site'
import { catalog } from '@/services/catalog'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  await loadCatalog()
  const url = (path: string) => new URL(path, siteConfig.url).toString()
  const staticPaths = ['/', '/puppies', '/shop', '/breeds', '/journal', '/about', '/contact', '/faq']
  return [
    ...staticPaths.map((p) => ({ url: url(p) })),
    ...catalog.puppies().filter((p) => p.status !== 'sold').map((p) => ({ url: url(`/puppies/${p.slug}`) })),
    ...catalog.products().map((p) => ({ url: url(`/products/${p.slug}`) })),
    ...catalog.breeds().map((b) => ({ url: url(`/breeds/${b.slug}`) })),
    ...catalog.articles().map((a) => ({ url: url(`/journal/${a.slug}`) })),
    ...policies.map((p) => ({ url: url(`/policies/${p.slug}`) })),
  ]
}

export const dynamic = 'force-dynamic'
