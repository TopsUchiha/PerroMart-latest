import type { Permission } from '@/types'

export interface AdminSection {
  slug: string
  label: string
  /** Undefined means every signed-in administrator. */
  permission?: Permission
  group: 'Store' | 'Catalogue' | 'Operations' | 'Business' | null
  stage: 3 | 4 | 5 | 6
  description: string
  inSidebar?: boolean
}

export const adminSections: AdminSection[] = [
  { slug: '', label: 'Overview', group: 'Store', stage: 3, description: 'Sales, stock, puppies and recent activity.' },
  { slug: 'puppies', label: 'Puppies', permission: 'puppies:manage', group: 'Catalogue', stage: 4, description: 'Add, edit and publish puppy listings.' },
  { slug: 'breeds', label: 'Breeds', permission: 'breeds:manage', group: 'Catalogue', stage: 4, description: 'Breed descriptions, images and ordering.' },
  { slug: 'products', label: 'Products', permission: 'products:manage', group: 'Catalogue', stage: 4, description: 'Products, variants and stock.' },
  { slug: 'categories', label: 'Product Categories', permission: 'products:manage', group: 'Catalogue', stage: 4, description: 'Shop departments and their images.' },
  { slug: 'media', label: 'Media Library', permission: 'media:manage', group: 'Catalogue', stage: 4, description: 'Every image on the storefront and where it is used.' },
  { slug: 'orders', label: 'Orders', permission: 'orders:view', group: 'Operations', stage: 4, description: 'Order progress, delivery and invoices.' },
  { slug: 'customers', label: 'Customers', permission: 'customers:view', group: 'Operations', stage: 5, description: 'Customer accounts and order history.' },
  { slug: 'enquiries', label: 'Puppy Enquiries', permission: 'enquiries:view', group: 'Operations', stage: 5, description: 'Follow enquiries from first contact to close.' },
  { slug: 'reviews', label: 'Reviews', permission: 'reviews:manage', group: 'Operations', stage: 5, description: 'Moderate reviews and testimonials.' },
  { slug: 'content', label: 'Website Content', permission: 'content:manage', group: 'Business', stage: 6, description: 'Homepage, articles, banners and search text.' },
  { slug: 'reports', label: 'Reports & Analytics', permission: 'reports:view', group: 'Business', stage: 6, description: 'Sales, inventory, customer and puppy reports.' },
  { slug: 'staff', label: 'Staff & Permissions', permission: 'roles:manage', group: 'Business', stage: 6, description: 'Staff accounts and roles.' },
  { slug: 'activity', label: 'Activity Log', permission: 'activity:view', group: 'Business', stage: 6, description: 'A record of administrative actions.' },
  { slug: 'settings', label: 'Settings', permission: 'settings:manage', group: 'Business', stage: 6, description: 'Store details, delivery, social links and integrations.' },
  { slug: 'notifications', label: 'Notifications', group: null, stage: 6, description: 'Orders, enquiries and stock alerts. Live notifications need the backend.' },
  { slug: 'account', label: 'Account settings', group: null, stage: 6, description: 'Your profile, session and notification preferences.' },
]

export const sectionHref = (base: string, slug: string) => (slug ? `${base}/${slug}` : base)

export const sectionsFor = (permissions: Permission[]) => adminSections.filter((s) => !s.permission || permissions.includes(s.permission))
