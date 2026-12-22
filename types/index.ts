export type ID = string

export type RoleName =
  | 'super_admin'
  | 'store_manager'
  | 'product_manager'
  | 'order_manager'
  | 'customer_support'

export type Permission =
  | 'puppies:manage'
  | 'breeds:manage'
  | 'products:manage'
  | 'orders:view'
  | 'orders:manage'
  | 'customers:view'
  | 'customers:manage'
  | 'enquiries:view'
  | 'roles:manage'
  | 'reports:view'
  | 'enquiries:manage'
  | 'reviews:manage'
  | 'content:manage'
  | 'media:manage'
  | 'settings:manage'
  | 'activity:view'

export interface Role {
  id: ID
  name: RoleName
  label: string
  description: string
  permissions: Permission[]
}

export interface User {
  id: ID
  email: string
  firstName: string
  lastName: string
  createdAt: string
}

export type AccountStatus = 'active' | 'suspended' | 'pending_verification'

export interface Address {
  id: ID
  label?: string
  fullName: string
  line1: string
  line2?: string
  city: string
  county?: string
  postcode: string
  country: string
  phone?: string
  isDefault?: boolean
}

export interface Customer extends User {
  phone?: string
  status: AccountStatus
  addresses: Address[]
  orderCount: number
}

export interface Admin extends User {
  roleId: ID
}

export interface Breed {
  id: ID
  slug: string
  name: string
  tagline: string
  summary: string
  description: string[]
  image: string
  gallery: string[]
  characteristics: { label: string; value: string }[]
  size: { height: string; weight: string; category: 'Toy' | 'Small' | 'Medium' | 'Large' | 'Giant' }
  coat: string
  grooming: string[]
  featured: boolean
  sortOrder: number
}

export type PuppyStatus = 'available' | 'reserved' | 'sold'
export type Gender = 'male' | 'female'

export interface PuppyParent {
  role: 'Sire' | 'Dam'
  name: string
  notes?: string
}

export interface Puppy {
  id: ID
  slug: string
  name: string
  breedId: ID
  gender: Gender
  dateOfBirth: string
  price: number | null
  status: PuppyStatus
  images: string[]
  colour: string
  summary: string
  description: string[]
  parents: PuppyParent[]
  /** Only populated with information verified and supplied by the breeder. */
  verifiedHealthInfo: string[]
  collection: string
  isDemo: boolean
}

export interface ProductCategory {
  id: ID
  slug: string
  name: string
  description: string
  image: string
  sortOrder: number
}

export interface ProductVariant {
  id: ID
  label: string
  price: number
  compareAtPrice?: number
  stock: number
  sku: string
}

export interface Review {
  id: ID
  productId: ID
  customerName: string
  rating: 1 | 2 | 3 | 4 | 5
  title: string
  body: string
  createdAt: string
  verifiedPurchase: boolean
}

export interface Product {
  id: ID
  slug: string
  name: string
  categoryId: ID
  summary: string
  description: string[]
  images: string[]
  variantLabel: string
  variants: ProductVariant[]
  specifications: { label: string; value: string }[]
  /** Empty array means the product has not been assessed for specific breeds. */
  suitableBreedIds: ID[]
  featured: boolean
  reviews: Review[]
  createdAt: string
}

export interface CartItem {
  productId: ID
  variantId: ID
  quantity: number
}

export type OrderStatus =
  | 'pending'
  | 'confirmed'
  | 'processing'
  | 'shipped'
  | 'delivered'
  | 'cancelled'

export type PaymentStatus = 'awaiting' | 'authorised' | 'paid' | 'failed' | 'refunded'

export interface OrderItem {
  id: ID
  productId: ID
  variantId: ID
  name: string
  variantLabel: string
  unitPrice: number
  quantity: number
  image: string
}

export interface Payment {
  id: ID
  orderId: ID
  provider: string
  status: PaymentStatus
  amount: number
  currency: 'USD'
  reference?: string
  updatedAt: string
}

export interface DeliveryMethod {
  id: ID
  label: string
  description: string
  price: number
}

export interface Order {
  id: ID
  reference: string
  customerId: ID
  customerName: string
  customerEmail: string
  items: OrderItem[]
  subtotal: number
  deliveryCost: number
  total: number
  status: OrderStatus
  payment: Payment
  deliveryMethod: string
  shippingAddress: Address
  createdAt: string
}

export type EnquiryStatus = 'new' | 'in_progress' | 'closed'

export interface PuppyEnquiry {
  id: ID
  puppyId: ID
  name: string
  email: string
  phone: string
  message: string
  status: EnquiryStatus
  createdAt: string
}

export interface Article {
  slug: string
  title: string
  excerpt: string
  image: string
  category: string
  readingMinutes: number
  body: { heading?: string; paragraphs: string[] }[]
}

export interface Testimonial {
  id: ID
  quote: string
  author: string
  context: string
  isDemo: boolean
}

export interface ServiceResult<T> {
  ok: boolean
  data?: T
  error?: string
}
