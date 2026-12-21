export const siteConfig = {
  name: 'PerroMart',
  shortName: 'PerroMart',
  tagline: 'The premium dog boutique & puppy marketplace',
  description:
    'PerroMart is a premium dog boutique: meet Cavalier King Charles Spaniel and Shih Tzu puppies, and shop carefully selected food, grooming, comfort and everyday essentials.',
  url: process.env.NEXT_PUBLIC_SITE_URL ?? 'https://pawmarket-xi.vercel.app',
  currency: 'GBP',
  locale: 'en-GB',
  contact: {
    email: '[Business email to be confirmed]',
    phone: '[Business phone to be confirmed]',
    address: '[Registered business address to be confirmed]',
    hours: '[Opening hours to be confirmed]',
  },
  social: [
    { label: 'Instagram', handle: '[Instagram handle to be confirmed]' },
    { label: 'Facebook', handle: '[Facebook page to be confirmed]' },
    { label: 'TikTok', handle: '[TikTok handle to be confirmed]' },
  ],
}

/**
 * Shipping assumptions used for estimates only. These are placeholders until the
 * business confirms its delivery policy; the backend must recalculate on order creation.
 */
export const shippingConfig = {
  country: 'United Kingdom',
  /** Set to null to disable complimentary delivery messaging entirely. */
  freeStandardThreshold: 50 as number | null,
  methods: [
    { id: 'standard', label: 'Standard delivery', description: 'Estimated 3–5 working days', price: 4.95 },
    { id: 'express', label: 'Express delivery', description: 'Estimated 1–2 working days', price: 8.95 },
    { id: 'collect', label: 'Click & collect', description: 'Collection details confirmed by email', price: 0 },
  ],
} as const

export const announcements: string[] = [
  ...(shippingConfig.freeStandardThreshold !== null ? [`Standard UK delivery is free on orders over £${shippingConfig.freeStandardThreshold}`] : []),
  'Cavalier King Charles Spaniel & Shih Tzu puppies — enquire today',
  'Every puppy enquiry is answered personally',
]

export const mainNav = [
  { label: 'Home', href: '/' },
  { label: 'Puppies', href: '/puppies' },
  { label: 'Shop', href: '/shop' },
  { label: 'Dog Breeds', href: '/breeds' },
  { label: 'Journal', href: '/journal' },
  { label: 'About', href: '/about' },
  { label: 'Contact', href: '/contact' },
]

export const footerNav = {
  shop: [
    { label: 'All products', href: '/shop' },
    { label: 'Food & nutrition', href: '/shop?category=food-nutrition' },
    { label: 'Grooming & care', href: '/shop?category=grooming-care' },
    { label: 'Beds & comfort', href: '/shop?category=beds-comfort' },
    { label: 'Wishlist', href: '/wishlist' },
  ],
  puppies: [
    { label: 'Available puppies', href: '/puppies' },
    { label: 'Dog breeds', href: '/breeds' },
    { label: 'Puppy sales policy', href: '/policies/puppy-sales' },
    { label: 'Make an enquiry', href: '/contact' },
  ],
  service: [
    { label: 'FAQ', href: '/faq' },
    { label: 'Contact us', href: '/contact' },
    { label: 'Delivery information', href: '/policies/delivery' },
    { label: 'Returns & refunds', href: '/policies/returns' },
  ],
  about: [
    { label: 'Our story', href: '/about' },
    { label: 'The Journal', href: '/journal' },
    { label: 'Privacy policy', href: '/policies/privacy' },
    { label: 'Terms & conditions', href: '/policies/terms' },
  ],
}
