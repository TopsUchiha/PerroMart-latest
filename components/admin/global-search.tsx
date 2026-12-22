'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { Search } from 'lucide-react'
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import type { SearchEntry } from '@/services/admin/search'

export function GlobalSearch({ index }: { index: SearchEntry[] }) {
  const [open, setOpen] = useState(false)
  const [q, setQ] = useState('')
  const term = q.trim().toLowerCase()
  const results = term ? index.filter((e) => `${e.label} ${e.detail} ${e.type}`.toLowerCase().includes(term)).slice(0, 12) : []

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setOpen((o) => !o)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  return (
    <Dialog open={open} onOpenChange={(next) => { setOpen(next); if (!next) setQ('') }}>
      <DialogTrigger aria-label="Search (Ctrl+K)" className="inline-flex size-10 items-center justify-center gap-2 rounded-md text-sm text-muted-foreground hover:bg-muted md:h-9 md:w-56 md:justify-start md:border md:border-input md:px-3">
        <Search className="size-4 shrink-0" aria-hidden />
        <span className="hidden md:inline">Search…</span>
      </DialogTrigger>
      <DialogContent className="top-20 max-h-[75dvh] translate-y-0 content-start overflow-y-auto sm:max-w-lg">
        <DialogTitle>Search</DialogTitle>
        <input
          autoFocus
          value={q}
          onChange={(e) => setQ(e.target.value)}
          aria-label="Search pages, puppies, products, orders, customers and enquiries"
          placeholder="Name, SKU, order or email"
          className="h-11 w-full min-w-0 rounded-md border border-input bg-background px-3 text-base outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
        />
        <p className="sr-only" role="status">{term ? `${results.length} results` : ''}</p>
        {term && results.length === 0 && <p className="text-muted-foreground">Nothing matches “{q.trim()}”.</p>}
        <ul className="flex min-w-0 flex-col">
          {results.map((r, i) => (
            <li key={i}>
              <Link href={r.href} onClick={() => { setOpen(false); setQ('') }} className="flex items-center justify-between gap-3 rounded-md px-2 py-2.5 hover:bg-muted focus-visible:bg-muted">
                <span className="min-w-0">
                  <span className="block truncate font-medium">{r.label}</span>
                  <span className="block truncate text-xs text-muted-foreground">{r.detail}</span>
                </span>
                <span className="shrink-0 text-xs text-muted-foreground">{r.type}</span>
              </Link>
            </li>
          ))}
        </ul>
      </DialogContent>
    </Dialog>
  )
}
