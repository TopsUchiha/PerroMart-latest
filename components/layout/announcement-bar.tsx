'use client'

import { useEffect, useState } from 'react'
import { announcements } from '@/data/site'

export function AnnouncementBar() {
  const [index, setIndex] = useState(0)
  const [paused, setPaused] = useState(false)

  useEffect(() => {
    if (paused || announcements.length < 2) return
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduce) return
    const t = window.setInterval(() => setIndex((i) => (i + 1) % announcements.length), 5000)
    return () => window.clearInterval(t)
  }, [paused])

  if (announcements.length === 0) return null

  return (
    <div
      className="bg-primary text-primary-foreground"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <p className="mx-auto max-w-7xl px-4 py-2 text-center text-xs tracking-[0.15em] uppercase" aria-live="polite">
        <span key={index} className="inline-block animate-in fade-in duration-500">
          {announcements[index]}
        </span>
      </p>
    </div>
  )
}
