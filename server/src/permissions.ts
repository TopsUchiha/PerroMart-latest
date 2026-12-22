/** The server is the authority on permissions. The website only mirrors these to tidy its menus. */
export const allPermissions = [
  'puppies:manage', 'breeds:manage', 'products:manage', 'orders:view', 'orders:manage', 'customers:view', 'customers:manage',
  'enquiries:view', 'enquiries:manage', 'reviews:manage', 'content:manage', 'media:manage', 'settings:manage', 'activity:view',
  'roles:manage', 'reports:view',
] as const

export type Permission = (typeof allPermissions)[number]

export const rolePermissions = {
  super_admin: [...allPermissions],
  store_manager: ['puppies:manage', 'breeds:manage', 'products:manage', 'orders:view', 'orders:manage', 'customers:view', 'enquiries:view', 'enquiries:manage', 'reviews:manage', 'content:manage', 'media:manage', 'activity:view', 'reports:view'],
  product_manager: ['products:manage', 'media:manage', 'reports:view'],
  order_manager: ['orders:view', 'orders:manage', 'customers:view'],
  customer_support: ['orders:view', 'customers:view', 'enquiries:view', 'enquiries:manage', 'reviews:manage'],
} satisfies Record<string, Permission[]>

export type RoleName = keyof typeof rolePermissions
export const roleNames = Object.keys(rolePermissions) as [RoleName, ...RoleName[]]
