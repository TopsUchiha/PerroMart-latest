/** All dates are calendar days (YYYY-MM-DD) in the store's time zone, Ohio. */
export const today = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'America/New_York' }).format(new Date())

const toDate = (d: string) => new Date(`${d}T00:00:00Z`)
const toDay = (d: Date) => d.toISOString().slice(0, 10)
export const addDays = (d: string, n: number) => toDay(new Date(toDate(d).getTime() + n * 86_400_000))
const isDay = (d: unknown): d is string => typeof d === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d) && !Number.isNaN(toDate(d).getTime()) && toDay(toDate(d)) === d

export const presets = [
  { key: 'today', label: 'Today', days: 1 },
  { key: '7d', label: '7 days', days: 7 },
  { key: '30d', label: '30 days', days: 30 },
  { key: '90d', label: '90 days', days: 90 },
] as const

export interface DateRange {
  key: string
  from: string
  to: string
}

export function parseRange(params: { range?: unknown; from?: unknown; to?: unknown }): DateRange {
  const end = today()
  if (isDay(params.from) && isDay(params.to)) {
    const [a, b] = [params.from, params.to].sort()
    // Cap very long ranges so a typed address cannot create thousands of chart points.
    return { key: 'custom', from: a < addDays(b, -730) ? addDays(b, -730) : a, to: b }
  }
  const preset = presets.find((p) => p.key === params.range) ?? presets[2]
  return { key: preset.key, from: addDays(end, 1 - preset.days), to: end }
}

export const inRange = (day: string, r: DateRange) => day.slice(0, 10) >= r.from && day.slice(0, 10) <= r.to

export const weekStart = (d: string) => addDays(d, -((toDate(d).getUTCDay() + 6) % 7))

export const shortDay = (d: string) => new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' }).format(toDate(d))

/** Splits a range into daily, weekly or monthly points, including empty ones. */
export function buckets(r: DateRange) {
  const length = Math.round((toDate(r.to).getTime() - toDate(r.from).getTime()) / 86_400_000) + 1
  const unit: 'day' | 'week' | 'month' = length <= 31 ? 'day' : length <= 120 ? 'week' : 'month'
  const keyOf = (d: string) => (unit === 'day' ? d : unit === 'week' ? weekStart(d) : d.slice(0, 7))
  const keys: string[] = []
  for (let d = r.from; d <= r.to; d = addDays(d, 1)) if (keys.at(-1) !== keyOf(d)) keys.push(keyOf(d))
  const label = (k: string) => (unit === 'month' ? new Intl.DateTimeFormat('en-US', { month: 'short', year: '2-digit', timeZone: 'UTC' }).format(toDate(`${k}-01`)) : unit === 'week' ? `Week of ${shortDay(k)}` : shortDay(k))
  return { unit, keyOf, points: keys.map((key) => ({ key, label: label(key) })) }
}
