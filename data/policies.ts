import { shippingConfig, siteConfig } from '@/data/site'

export interface Policy {
  slug: string
  title: string
  summary: string
  sections: { heading: string; paragraphs: string[] }[]
}

const freeDelivery =
  shippingConfig.freeStandardThreshold !== null
    ? `Standard UK delivery is free on orders over £${shippingConfig.freeStandardThreshold}.`
    : 'Delivery charges are shown at checkout.'

export const policies: Policy[] = [
  {
    slug: 'delivery',
    title: 'Delivery information',
    summary: 'How and when your PerroMart order reaches you.',
    sections: [
      {
        heading: 'Delivery options',
        paragraphs: [
          ...shippingConfig.methods.map((m) => `${m.label} — ${m.price === 0 ? 'free' : `£${m.price.toFixed(2)}`}. ${m.description}.`),
          freeDelivery,
        ],
      },
      { heading: 'Where we deliver', paragraphs: [`We currently deliver within the ${shippingConfig.country}. Delivery times are estimates and begin once your order has been dispatched.`] },
      { heading: 'Puppies', paragraphs: ['Puppies are never sent by courier. Collection or a personal handover is arranged directly with you once a reservation is confirmed.'] },
    ],
  },
  {
    slug: 'returns',
    title: 'Returns & refunds',
    summary: 'Our approach to returns on shop products.',
    sections: [
      { heading: 'Returning a product', paragraphs: ['Unused products in their original packaging can be returned within 30 days of delivery. Please contact us first so we can confirm the return.'] },
      { heading: 'Items we cannot accept', paragraphs: ['For hygiene reasons, opened food, treats and grooming products cannot be returned unless faulty.'] },
      { heading: 'Refunds', paragraphs: ['Once a return is received and checked, refunds are issued to the original payment method. Your statutory rights are not affected.'] },
    ],
  },
  {
    slug: 'puppy-sales',
    title: 'Puppy sales policy',
    summary: 'How puppy enquiries, reservations and handovers work.',
    sections: [
      { heading: 'Enquiries', paragraphs: ['Every puppy enquiry is read and answered personally. Submitting an enquiry does not reserve a puppy or create any obligation.'] },
      { heading: 'Reservations', paragraphs: ['A puppy is only reserved once we have spoken with you and confirmed the reservation in writing, including any deposit terms.'] },
      { heading: 'Health and paperwork', paragraphs: ['Health, vaccination and microchip details are shared as supplied by the breeder. Please review all paperwork before collection and raise any questions with us.'] },
    ],
  },
  {
    slug: 'privacy',
    title: 'Privacy policy',
    summary: 'How we handle your personal information.',
    sections: [
      { heading: 'What we collect', paragraphs: ['We collect the details you give us when you place an order, make an enquiry or join our newsletter — such as your name, email, phone number and delivery address.'] },
      { heading: 'How we use it', paragraphs: ['Your information is used to fulfil orders, respond to enquiries and, if you opt in, send occasional updates. We do not sell your personal data.'] },
      { heading: 'Your rights', paragraphs: [`Under UK GDPR you can request access to, correction of or deletion of your data. Contact us at ${siteConfig.contact.email}.`] },
    ],
  },
  {
    slug: 'terms',
    title: 'Terms & conditions',
    summary: 'The terms that apply when you use PerroMart.',
    sections: [
      { heading: 'About these terms', paragraphs: [`These terms apply to purchases and enquiries made through ${siteConfig.name}. By placing an order you agree to them.`] },
      { heading: 'Pricing and availability', paragraphs: ['Prices are shown in pounds sterling and include VAT where applicable. Products and puppies are subject to availability.'] },
      { heading: 'Contact', paragraphs: [`Questions about these terms can be sent to ${siteConfig.contact.email}.`] },
    ],
  },
]

export const policyBySlug = (slug: string) => policies.find((p) => p.slug === slug)
