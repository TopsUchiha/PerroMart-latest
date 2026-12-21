'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useState } from 'react'
import { Heart, Menu, Search, ShoppingBag } from 'lucide-react'
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from '@/components/ui/sheet'
import { mainNav, siteConfig } from '@/data/site'
import { useStore } from '@/hooks/use-store'
import { cn } from '@/lib/utils'
import { AnnouncementBar } from './announcement-bar'

function Logo() {
  return (
    <Link href="/" className="flex flex-col leading-none" aria-label={`${siteConfig.name} home`}>
      <span className="font-serif text-2xl font-semibold tracking-wide text-foreground md:text-3xl">PerroMart</span>
      <span className="text-[0.6rem] uppercase tracking-[0.3em] text-muted-foreground">Dog boutique</span>
    </Link>
  )
}

function SearchForm({ onSubmitted, id }: { onSubmitted?: () => void; id: string }) {
  const router = useRouter()
  const [q, setQ] = useState('')
  return (
    <form
      role="search"
      className="relative"
      onSubmit={(e) => {
        e.preventDefault()
        const term = q.trim().slice(0, 100)
        if (!term) return
        router.push(`/search?q=${encodeURIComponent(term)}`)
        onSubmitted?.()
      }}
    >
      <label htmlFor={id} className="sr-only">
        Search puppies and products
      </label>
      <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
      <input
        id={id}
        type="search"
        value={q}
        maxLength={100}
        onChange={(e) => setQ(e.target.value)}
        placeholder="Search puppies, breeds, products"
        className="h-10 w-full rounded-full border border-input bg-background pl-9 pr-4 text-sm outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30"
      />
    </form>
  )
}

export function SiteHeader() {
  const pathname = usePathname()
  const { totals, wishlist, ready } = useStore()
  const [open, setOpen] = useState(false)
  const isActive = (href: string) => (href === '/' ? pathname === '/' : pathname.startsWith(href))

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/95 backdrop-blur supports-backdrop-filter:bg-background/85">
      <AnnouncementBar />
      <div className="mx-auto flex h-18 max-w-7xl items-center justify-between gap-4 px-4 md:h-20 md:px-8">
        <div className="flex items-center gap-2 lg:hidden">
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger className="inline-flex size-10 items-center justify-center rounded-md hover:bg-muted" aria-label="Open menu">
              <Menu className="size-5" />
            </SheetTrigger>
            <SheetContent side="left" className="w-full max-w-sm bg-background p-6">
              <SheetTitle className="font-serif text-2xl">Menu</SheetTitle>
              <SearchForm id="mobile-search" onSubmitted={() => setOpen(false)} />
              <nav aria-label="Mobile" className="flex flex-col">
                {mainNav.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setOpen(false)}
                    aria-current={isActive(item.href) ? 'page' : undefined}
                    className="border-b border-border py-4 font-serif text-2xl text-foreground aria-[current=page]:text-primary"
                  >
                    {item.label}
                  </Link>
                ))}
                <Link href="/wishlist" onClick={() => setOpen(false)} className="py-4 text-sm text-muted-foreground">
                  Wishlist
                </Link>
              </nav>
            </SheetContent>
          </Sheet>
        </div>

        <Logo />

        <nav aria-label="Main" className="hidden items-center gap-7 lg:flex">
          {mainNav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              aria-current={isActive(item.href) ? 'page' : undefined}
              className={cn(
                'relative py-2 text-sm tracking-wide text-foreground/80 transition-colors hover:text-foreground',
                'after:absolute after:inset-x-0 after:bottom-0 after:h-px after:origin-left after:scale-x-0 after:bg-primary after:transition-transform hover:after:scale-x-100 aria-[current=page]:text-foreground aria-[current=page]:after:scale-x-100',
              )}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-1">
          <div className="hidden w-56 xl:block">
            <SearchForm id="desktop-search" />
          </div>
          <Link href="/search" className="inline-flex size-10 items-center justify-center rounded-md hover:bg-muted xl:hidden" aria-label="Search">
            <Search className="size-5" />
          </Link>
          <Link href="/wishlist" className="relative hidden size-10 items-center justify-center rounded-md hover:bg-muted sm:inline-flex" aria-label={`Wishlist, ${wishlist.length} items`}>
            <Heart className="size-5" />
            {ready && wishlist.length > 0 && <CountBadge count={wishlist.length} />}
          </Link>
          <Link href="/cart" className="relative inline-flex size-10 items-center justify-center rounded-md hover:bg-muted" aria-label={`Shopping bag, ${totals.itemCount} items`}>
            <ShoppingBag className="size-5" />
            {ready && totals.itemCount > 0 && <CountBadge count={totals.itemCount} />}
          </Link>
        </div>
      </div>
    </header>
  )
}

function CountBadge({ count }: { count: number }) {
  return (
    <span aria-hidden className="absolute right-0.5 top-0.5 flex min-w-4.5 items-center justify-center rounded-full bg-primary px-1 text-[0.65rem] font-medium leading-4.5 text-primary-foreground">
      {count}
    </span>
  )
}
