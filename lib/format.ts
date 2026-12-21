import type { PuppyStatus } from '@/types'

const currency = new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'GBP' })

export function formatPrice(value: number) {
  return currency.format(value)
}

export function formatDate(iso: string) {
  return new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(iso))
}

export function ageInWeeks(dateOfBirth: string, now: Date = new Date()) {
  const diff = now.getTime() - new Date(dateOfBirth).getTime()
  return Math.max(0, Math.floor(diff / (1000 * 60 * 60 * 24 * 7)))
}

export function formatAge(dateOfBirth: string) {
  const weeks = ageInWeeks(dateOfBirth)
  if (weeks < 16) return `${weeks} weeks`
  return `${Math.floor(weeks / 4.345)} months`
}

export const puppyStatusLabel: Record<PuppyStatus, string> = {
  available: 'Available',
  reserved: 'Reserved',
  sold: 'Sold',
}

export function titleCase(value: string) {
  return value.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())
}
