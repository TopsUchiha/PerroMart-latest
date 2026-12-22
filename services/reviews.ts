'use server'

import { redirect } from 'next/navigation'
import { apiRequest } from '@/services/api-client'

export async function submitReview(f: FormData) {
  const { slug, productId, customerName, rating, title, body } = Object.fromEntries(f) as Record<string, string>
  if (!/^[a-z0-9-]*$/.test(slug)) return
  // People never see this field; automated spam fills it in.
  if (f.get('hp_check')) redirect(`${slug ? `/products/${slug}` : '/'}?review=sent#reviews`)
  const result = await apiRequest('/reviews', { method: 'POST', body: { productId, customerName, rating, title, body } })
  redirect(`${slug ? `/products/${slug}` : '/'}?review=${result.ok ? 'sent' : 'failed'}#reviews`)
}
