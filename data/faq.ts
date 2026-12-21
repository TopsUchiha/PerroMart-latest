import { shippingConfig } from '@/data/site'

export const faqGroups: { title: string; items: { q: string; a: string }[] }[] = [
  {
    title: 'Puppies',
    items: [
      { q: 'Which breeds do you offer?', a: 'We focus on Cavalier King Charles Spaniels and Shih Tzus, so we can know each breed and each litter well.' },
      { q: 'How do I enquire about a puppy?', a: 'Open the puppy’s page and send an enquiry. We reply personally to talk through the puppy, your home and the next steps.' },
      { q: 'Does an enquiry reserve a puppy?', a: 'No. A puppy is only reserved once we have spoken and confirmed the reservation with you in writing.' },
      { q: 'Can a puppy be delivered?', a: 'Puppies are never sent by courier. Collection or a personal handover is arranged directly with you.' },
    ],
  },
  {
    title: 'Orders & delivery',
    items: [
      {
        q: 'How much is delivery?',
        a: `${shippingConfig.methods.map((m) => `${m.label}: ${m.price === 0 ? 'free' : `£${m.price.toFixed(2)}`}`).join('. ')}.${
          shippingConfig.freeStandardThreshold !== null ? ` Standard delivery is free on orders over £${shippingConfig.freeStandardThreshold}.` : ''
        }`,
      },
      { q: 'Where do you deliver?', a: `We currently deliver within the ${shippingConfig.country}.` },
      { q: 'Can I return a product?', a: 'Unused products in original packaging can be returned within 30 days. Opened food and grooming products cannot be returned unless faulty.' },
    ],
  },
]
