'use client'

import Image from 'next/image'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useState, useTransition } from 'react'
import { Menu as Dropdown } from '@base-ui/react/menu'
import {
  Activity, BarChart3, Bell, Dog, FileText, FolderTree, Images, LayoutDashboard, Menu, MessageSquare, Package,
  PanelLeftClose, PanelLeftOpen, PawPrint, Plus, Settings, ShieldCheck, ShoppingCart, Star, UserRound, Users,
  type LucideIcon,
} from 'lucide-react'
import { GlobalSearch } from '@/components/admin/global-search'
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from '@/components/ui/sheet'
import { adminSections, sectionHref, sectionsFor } from '@/lib/admin/navigation'
import { cn } from '@/lib/utils'
import { signOut } from '@/services/admin/auth'
import type { SearchEntry } from '@/services/admin/search'
import type { Permission } from '@/types'

const icons: Record<string, LucideIcon> = {
  '': LayoutDashboard, puppies: PawPrint, breeds: Dog, products: Package, categories: FolderTree, media: Images,
  orders: ShoppingCart, customers: Users, enquiries: MessageSquare, reviews: Star, content: FileText,
  reports: BarChart3, staff: ShieldCheck, activity: Activity, settings: Settings,
}
const COLLAPSE_KEY = 'perromart.admin.sidebar'
const iconButton = 'inline-flex size-10 shrink-0 items-center justify-center rounded-md hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring'

function Nav({ base, permissions, collapsed, onNavigate }: { base: string; permissions: Permission[]; collapsed?: boolean; onNavigate?: () => void }) {
  const pathname = usePathname()
  const visible = sectionsFor(permissions).filter((s) => s.group)
  return (
    <nav aria-label="Admin" className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-2 py-3">
      {(['Store', 'Catalogue', 'Operations', 'Business'] as const).map((group) => {
        const items = visible.filter((s) => s.group === group)
        if (items.length === 0) return null
        return (
          <div key={group} className="flex flex-col gap-0.5">
            <p className={cn('px-3 pb-1 text-[0.68rem] font-medium uppercase tracking-wider text-muted-foreground', (collapsed || group === 'Store') && 'sr-only')}>{group}</p>
            {items.map((s) => {
              const href = sectionHref(base, s.slug)
              const active = s.slug === (pathname.split('/')[2] ?? '')
              const Icon = icons[s.slug] ?? LayoutDashboard
              return (
                <Link
                  key={s.slug}
                  href={href}
                  onClick={onNavigate}
                  title={collapsed ? s.label : undefined}
                  aria-current={active ? 'page' : undefined}
                  className={cn('flex h-9 shrink-0 items-center gap-3 rounded-md px-3 text-sm text-foreground/80 hover:bg-accent aria-[current=page]:bg-primary aria-[current=page]:text-primary-foreground', collapsed && 'justify-center px-0')}
                >
                  <Icon className="size-4 shrink-0" aria-hidden />
                  <span className={cn('truncate', collapsed && 'sr-only')}>{s.label}</span>
                </Link>
              )
            })}
          </div>
        )
      })}
    </nav>
  )
}

function Brand({ base, collapsed }: { base: string; collapsed?: boolean }) {
  return (
    <Link href={base} className={cn('flex h-14 shrink-0 items-center gap-2 border-b border-border px-4', collapsed && 'justify-center px-0')}>
      <Image src="/images/logo-mark.png" alt="" width={351} height={351} className="size-8" />
      <span className={cn('text-sm font-semibold', collapsed && 'sr-only')}>PerroMart Admin</span>
    </Link>
  )
}

const menuItem = 'flex cursor-pointer items-center gap-2 rounded-md px-3 py-2 text-sm outline-none data-highlighted:bg-muted'

function TopMenu({ label, icon: Icon, children }: { label: string; icon: LucideIcon; children: React.ReactNode }) {
  return (
    <Dropdown.Root>
      <Dropdown.Trigger aria-label={label} className={iconButton}>
        <Icon className="size-4" aria-hidden />
      </Dropdown.Trigger>
      <Dropdown.Portal>
        <Dropdown.Positioner align="end" sideOffset={6} className="z-50">
          <Dropdown.Popup className="min-w-52 rounded-lg border border-border bg-popover p-1 shadow-lg outline-none">{children}</Dropdown.Popup>
        </Dropdown.Positioner>
      </Dropdown.Portal>
    </Dropdown.Root>
  )
}

export function AdminShell({ base, roleLabel, permissions, searchIndex, children }: { base: string; roleLabel: string; permissions: Permission[]; searchIndex: SearchEntry[]; children: React.ReactNode }) {
  const pathname = usePathname()
  const [collapsed, setCollapsed] = useState(false)
  const [drawer, setDrawer] = useState(false)
  const [, startTransition] = useTransition()
  const current = adminSections.find((s) => s.slug === (pathname.split('/')[2] ?? ''))
  const quick = sectionsFor(permissions).filter((s) => ['puppies', 'products', 'orders', 'enquiries', 'media'].includes(s.slug))

  useEffect(() => {
    try { setCollapsed(window.localStorage.getItem(COLLAPSE_KEY) === '1') } catch {}
  }, [])

  function toggle() {
    setCollapsed((c) => {
      try { window.localStorage.setItem(COLLAPSE_KEY, c ? '0' : '1') } catch {}
      return !c
    })
  }

  return (
    <div className="flex min-h-dvh bg-background">
      <a href="#admin-main" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:rounded-md focus:bg-primary focus:px-3 focus:py-2 focus:text-primary-foreground">Skip to content</a>
      <aside className={cn('sticky top-0 hidden h-dvh shrink-0 flex-col border-r border-border bg-card lg:flex', collapsed ? 'w-16' : 'w-60')}>
        <Brand base={base} collapsed={collapsed} />
        <Nav base={base} permissions={permissions} collapsed={collapsed} />
        <button type="button" onClick={toggle} aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'} className="flex h-11 shrink-0 items-center justify-center gap-2 border-t border-border text-sm text-muted-foreground hover:bg-accent">
          {collapsed ? <PanelLeftOpen className="size-4" aria-hidden /> : <><PanelLeftClose className="size-4" aria-hidden /> Collapse</>}
        </button>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-14 items-center gap-1 border-b border-border bg-background px-2 sm:px-4">
          <Sheet open={drawer} onOpenChange={setDrawer}>
            <SheetTrigger aria-label="Open navigation" className={cn(iconButton, 'lg:hidden')}>
              <Menu className="size-5" aria-hidden />
            </SheetTrigger>
            <SheetContent side="left" className="gap-0 bg-card p-0 data-[side=left]:w-72 data-[side=left]:max-w-[85vw]">
              <SheetTitle className="sr-only">Navigation</SheetTitle>
              <Brand base={base} />
              <Nav base={base} permissions={permissions} onNavigate={() => setDrawer(false)} />
            </SheetContent>
          </Sheet>
          <nav aria-label="Breadcrumb" className="min-w-0 flex-1">
            <ol className="flex items-center gap-2 text-sm">
              <li className="hidden text-muted-foreground sm:block"><Link href={base}>Admin</Link></li>
              <li aria-hidden className="hidden text-muted-foreground sm:block">/</li>
              <li aria-current="page" className="truncate font-medium">{current?.label ?? 'Admin'}</li>
            </ol>
          </nav>
          <GlobalSearch index={searchIndex} />
          {quick.length > 0 && (
            <TopMenu label="Quick actions" icon={Plus}>
              {quick.map((s) => (
                <Dropdown.LinkItem key={s.slug} closeOnClick className={menuItem} render={<Link href={sectionHref(base, s.slug)} />}>
                  Manage {s.label.toLowerCase()}
                </Dropdown.LinkItem>
              ))}
            </TopMenu>
          )}
          <Link href={`${base}/notifications`} aria-label="Notifications" className={iconButton}>
            <Bell className="size-4" aria-hidden />
          </Link>
          <TopMenu label="Account menu" icon={UserRound}>
            <p className="px-3 py-2 text-xs text-muted-foreground">Signed in<br /><span className="text-sm font-medium text-foreground">{roleLabel}</span></p>
            <Dropdown.LinkItem closeOnClick className={menuItem} render={<Link href={`${base}/account`} />}>Account settings</Dropdown.LinkItem>
            <Dropdown.LinkItem closeOnClick className={menuItem} render={<Link href="/" />}>View storefront</Dropdown.LinkItem>
            <Dropdown.Item className={menuItem} onClick={() => startTransition(() => signOut())}>Log out</Dropdown.Item>
          </TopMenu>
        </header>
        <p className="border-b border-border bg-muted px-4 py-1.5 text-center text-xs text-muted-foreground">The figures and records here are still sample data.</p>
        <main id="admin-main" className="mx-auto w-full max-w-[1600px] flex-1 p-4 sm:p-6">{children}</main>
      </div>
    </div>
  )
}
