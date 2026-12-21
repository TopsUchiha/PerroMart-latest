import type { Article, Testimonial } from '@/types'

export const testimonials: Testimonial[] = [
  { id: 't1', quote: 'The whole enquiry felt personal and unhurried. We always knew what the next step would be.', author: 'Demonstration review', context: 'Puppy enquiry', isDemo: true },
  { id: 't2', quote: 'Beautiful, practical things for our Cavalier. The harness fits perfectly.', author: 'Demonstration review', context: 'Shop customer', isDemo: true },
  { id: 't3', quote: 'Helpful grooming advice for our Shih Tzu’s coat, and the brush set has made such a difference.', author: 'Demonstration review', context: 'Shop customer', isDemo: true },
]

export const articles: Article[] = [
  {
    slug: 'preparing-your-home-for-a-new-puppy',
    title: 'Preparing Your Home for a New Puppy',
    excerpt: 'A calm, practical checklist for the weeks before your puppy comes home.',
    image: '/images/intro.png',
    category: 'New owners',
    readingMinutes: 5,
    body: [
      { paragraphs: ['Bringing a puppy home is a wonderful moment. A little preparation helps the first days feel calm for everyone.'] },
      { heading: 'Create a quiet corner', paragraphs: ['Choose a draught-free spot for a bed, away from the busiest part of the house, where your puppy can rest undisturbed.'] },
      { heading: 'Puppy-proof the essentials', paragraphs: ['Tidy away cables, shoes and anything chewable. Use gates to limit access to stairs and rooms you would rather keep off-limits for now.'] },
      { heading: 'Register with a vet', paragraphs: ['Arrange a veterinary practice before collection day so you can book an early check-up and discuss vaccinations and care.'] },
    ],
  },
  {
    slug: 'caring-for-a-shih-tzu-coat',
    title: 'Caring for a Shih Tzu’s Coat',
    excerpt: 'Brushing routines, coat styles and when to call in a professional groomer.',
    image: '/images/cat-grooming.png',
    category: 'Grooming',
    readingMinutes: 4,
    body: [
      { paragraphs: ['The Shih Tzu’s double coat grows continuously, so a steady routine matters more than occasional effort.'] },
      { heading: 'Choose a coat style', paragraphs: ['A full coat needs daily brushing; a shorter puppy cut is easier to maintain at home between professional appointments.'] },
      { heading: 'Brush in layers', paragraphs: ['Work through the coat section by section with a pin brush, then finish with a comb to find any small tangles.'] },
    ],
  },
  {
    slug: 'understanding-cavalier-king-charles-spaniels',
    title: 'Understanding Cavalier King Charles Spaniels',
    excerpt: 'Temperament, daily routines and what to ask before welcoming a Cavalier.',
    image: '/images/breed-cavalier-2.png',
    category: 'Breeds',
    readingMinutes: 6,
    body: [
      { paragraphs: ['Cavaliers are known for their affectionate, sociable nature and tend to enjoy being close to their people.'] },
      { heading: 'Questions to ask', paragraphs: ['Ask breeders about the parents’ temperament and any documented health testing, and discuss breed-specific considerations with your vet.'] },
    ],
  },
  {
    slug: 'choosing-appropriate-dog-food',
    title: 'Choosing Appropriate Dog Food',
    excerpt: 'How to read a label and make changes to your dog’s diet gradually.',
    image: '/images/cat-food.png',
    category: 'Nutrition',
    readingMinutes: 4,
    body: [
      { paragraphs: ['Every dog is different. Age, size and activity level all influence what and how much they should eat.'] },
      { heading: 'Change gradually', paragraphs: ['When switching foods, mix the new food in over around a week. Speak with your vet about specific dietary needs.'] },
    ],
  },
  {
    slug: 'essential-puppy-accessories',
    title: 'Essential Puppy Accessories',
    excerpt: 'The short list of things you genuinely need in the first month.',
    image: '/images/prod-harness.png',
    category: 'New owners',
    readingMinutes: 3,
    body: [
      { paragraphs: ['It is easy to overbuy for a new puppy. Start with the essentials and add as you learn their preferences.'] },
      { heading: 'The essentials', paragraphs: ['A comfortable bed, food and water bowls, a well-fitted collar or harness with ID tag, a lead, a few safe toys and a gentle brush.'] },
    ],
  },
]
