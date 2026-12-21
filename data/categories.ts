import type { ProductCategory } from '@/types'

export const categories: ProductCategory[] = [
  { id: 'cat_food', slug: 'food-nutrition', name: 'Dog Food & Nutrition', description: 'Complete meals, treats and feeding essentials.', image: '/images/cat-food.png', sortOrder: 1 },
  { id: 'cat_toys', slug: 'toys-entertainment', name: 'Toys & Entertainment', description: 'Natural rope, wool and enrichment toys.', image: '/images/cat-toys.png', sortOrder: 2 },
  { id: 'cat_grooming', slug: 'grooming-care', name: 'Grooming & Care', description: 'Brushes, combs and gentle coat care.', image: '/images/cat-grooming.png', sortOrder: 3 },
  { id: 'cat_collars', slug: 'collars-leashes', name: 'Collars & Leashes', description: 'Leather collars, leads and harnesses.', image: '/images/cat-collars.png', sortOrder: 4 },
  { id: 'cat_beds', slug: 'beds-comfort', name: 'Beds & Comfort', description: 'Beds, blankets and calm corners.', image: '/images/cat-beds.png', sortOrder: 5 },
  { id: 'cat_clothing', slug: 'clothing-accessories', name: 'Clothing & Accessories', description: 'Knitwear and coats for cooler days.', image: '/images/cat-clothing.png', sortOrder: 6 },
  { id: 'cat_health', slug: 'health-hygiene', name: 'Health & Hygiene', description: 'Everyday dental, paw and hygiene care.', image: '/images/cat-health.png', sortOrder: 7 },
  { id: 'cat_training', slug: 'training-essentials', name: 'Training Essentials', description: 'Treat pouches, leads and training aids.', image: '/images/cat-training.png', sortOrder: 8 },
]
