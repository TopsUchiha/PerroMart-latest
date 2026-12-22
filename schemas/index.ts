import { z } from 'zod'

const name = z.string().trim().min(2, 'Please enter at least 2 characters').max(80, 'Please keep this under 80 characters')
const email = z.string().trim().toLowerCase().email('Please enter a valid email address').max(254)
const phone = z
  .string()
  .trim()
  .regex(/^[+()\d\s-]{7,20}$/, 'Please enter a valid phone number')
const password = z
  .string()
  .min(12, 'Use at least 12 characters')
  .max(128)
  .regex(/[A-Za-z]/, 'Include at least one letter')
  .regex(/\d/, 'Include at least one number')

export const newsletterSchema = z.object({ email })

export const puppyEnquirySchema = z.object({
  name,
  email,
  phone,
  puppyId: z.string().trim().min(1, 'Please choose a puppy').max(64),
  message: z.string().trim().min(10, 'Please tell us a little more (at least 10 characters)').max(2000),
})

export const contactSchema = z.object({
  name,
  email,
  subject: z.string().trim().min(3, 'Please add a subject').max(120),
  message: z.string().trim().min(10, 'Please write at least 10 characters').max(2000),
})

export const loginSchema = z.object({ email, password: z.string().min(1, 'Please enter your password').max(128) })

export const registerSchema = z
  .object({ firstName: name, lastName: name, email, password, confirmPassword: z.string() })
  .refine((v) => v.password === v.confirmPassword, { path: ['confirmPassword'], message: 'Passwords do not match' })

export const forgotPasswordSchema = z.object({ email })

export const resetPasswordSchema = z
  .object({ token: z.string().min(1, 'This reset link is missing its token'), password, confirmPassword: z.string() })
  .refine((v) => v.password === v.confirmPassword, { path: ['confirmPassword'], message: 'Passwords do not match' })

export const addressSchema = z.object({
  fullName: name,
  line1: z.string().trim().min(3, 'Please enter your address').max(120),
  line2: z.string().trim().max(120).optional().or(z.literal('')),
  city: z.string().trim().min(2, 'Please enter a city').max(80),
  state: z.string().trim().toUpperCase().regex(/^[A-Z]{2}$/, 'Use the 2-letter state code'),
  postcode: z.string().trim().regex(/^\d{5}(-\d{4})?$/, 'Please enter a valid ZIP code'),
  country: z.literal('United States'),
})

export const checkoutSchema = z.object({
  firstName: name,
  lastName: name,
  email,
  phone,
  address: addressSchema.omit({ fullName: true }),
  deliveryMethod: z.enum(['standard', 'express', 'collect']),
  paymentMethod: z.enum(['card', 'paypal']),
  items: z
    .array(
      z.object({
        productId: z.string().max(64),
        variantId: z.string().max(64),
        quantity: z.number().int().min(1).max(10),
      }),
    )
    .min(1, 'Your bag is empty')
    .max(50),
})

export const puppyAdminSchema = z.object({
  name,
  breedId: z.string().min(1, 'Choose a breed'),
  gender: z.enum(['male', 'female']),
  dateOfBirth: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Choose a date of birth'),
  price: z.coerce.number().min(0, 'Price cannot be negative').max(100000).optional(),
  status: z.enum(['available', 'reserved', 'sold']),
  colour: z.string().trim().max(60).optional(),
  summary: z.string().trim().min(10, 'Add a short summary').max(240),
  description: z.string().trim().max(4000).optional(),
})

export const breedAdminSchema = z.object({
  name,
  slug: z.string().trim().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Use lowercase letters, numbers and hyphens'),
  tagline: z.string().trim().max(120).optional(),
  summary: z.string().trim().min(10, 'Add a short introduction').max(300),
  coat: z.string().trim().max(500).optional(),
  featured: z.boolean(),
})

export const productAdminSchema = z.object({
  name,
  categoryId: z.string().min(1, 'Choose a category'),
  summary: z.string().trim().min(10, 'Add a short summary').max(240),
  price: z.coerce.number().positive('Price must be greater than zero').max(10000),
  compareAtPrice: z.coerce.number().min(0).max(10000).optional(),
  stock: z.coerce.number().int('Stock must be a whole number').min(0, 'Stock cannot be negative').max(100000),
  sku: z.string().trim().min(2, 'Add a SKU').max(40),
})

export type FieldErrors = Record<string, string>

export function toFieldErrors(error: z.ZodError): FieldErrors {
  const out: FieldErrors = {}
  for (const issue of error.issues) {
    const key = issue.path.join('.')
    if (!out[key]) out[key] = issue.message
  }
  return out
}
