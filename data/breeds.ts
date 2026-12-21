import type { Breed } from '@/types'

export const breeds: Breed[] = [
  {
    id: 'breed_cavalier',
    slug: 'cavalier-king-charles-spaniel',
    name: 'Cavalier King Charles Spaniel',
    tagline: 'Gentle, affectionate and endlessly companionable',
    summary:
      'A small spaniel with soft, expressive eyes and a famously sociable nature, well suited to family homes.',
    description: [
      'The Cavalier King Charles Spaniel is a toy spaniel known for its friendly temperament and its enjoyment of human company. They tend to adapt comfortably to a range of home environments, from town flats to country houses, provided they have company and regular exercise.',
      'Cavaliers are recognised in four colours: Blenheim (chestnut and white), tricolour, black and tan, and ruby. Their silky, medium-length coat and feathered ears give the breed its distinctive, elegant appearance.',
      'Anyone considering a Cavalier should speak with a veterinary surgeon about breed-specific health considerations, and ask breeders for documented health testing of the parents.',
    ],
    image: '/images/breed-cavalier.png',
    gallery: ['/images/breed-cavalier.png', '/images/breed-cavalier-2.png', '/images/puppy-cavalier-1.png'],
    characteristics: [
      { label: 'Temperament', value: 'Affectionate, sociable, gentle' },
      { label: 'Exercise', value: 'Moderate — daily walks and play' },
      { label: 'With families', value: 'Typically adapts well' },
      { label: 'Recognised colours', value: 'Blenheim, tricolour, black & tan, ruby' },
    ],
    size: { height: 'Approx. 30–33 cm', weight: 'Approx. 5.9–8.2 kg', category: 'Small' },
    coat: 'Long, silky and lightly feathered, with a tendency to feather on the ears, chest and legs.',
    grooming: [
      'Brush two to three times a week to prevent tangles in the feathering.',
      'Check and gently clean the long ears regularly.',
      'Occasional bathing with a gentle dog shampoo.',
    ],
    featured: true,
    sortOrder: 1,
  },
  {
    id: 'breed_shihtzu',
    slug: 'shih-tzu',
    name: 'Shih Tzu',
    tagline: 'A confident companion with a luxurious coat',
    summary:
      'An outgoing, characterful little dog with a flowing double coat and a long history as a companion breed.',
    description: [
      'The Shih Tzu is a small companion breed with an outgoing, friendly character. Originally kept as a companion dog, it remains devoted to its household and generally enjoys being involved in daily family life.',
      'Their long, double coat is one of the breed’s defining features. Many owners keep their Shih Tzu in a shorter “puppy cut” for easier upkeep, while others maintain the traditional full coat with daily grooming.',
      'As a breed with a shorter muzzle, Shih Tzus benefit from owners who understand their needs in warm weather and during exercise. Discuss breed-specific health considerations with a veterinary surgeon.',
    ],
    image: '/images/breed-shihtzu.png',
    gallery: ['/images/breed-shihtzu.png', '/images/breed-shihtzu-2.png', '/images/puppy-shihtzu-1.png'],
    characteristics: [
      { label: 'Temperament', value: 'Outgoing, affectionate, characterful' },
      { label: 'Exercise', value: 'Light to moderate' },
      { label: 'With families', value: 'Typically adapts well' },
      { label: 'Coat colours', value: 'Wide variety, often gold & white' },
    ],
    size: { height: 'Up to approx. 27 cm', weight: 'Approx. 4.5–8 kg', category: 'Toy' },
    coat: 'Long, dense double coat that grows continuously and benefits from regular professional grooming.',
    grooming: [
      'Daily brushing for a full coat; several times weekly for a puppy cut.',
      'Professional grooming every four to eight weeks.',
      'Keep hair around the eyes tidy and clean.',
    ],
    featured: true,
    sortOrder: 2,
  },
]
