import { loadCatalog } from '@/services/live-catalog'
import type { Metadata } from 'next'
import { PuppyBrowser } from '@/components/puppies/puppy-browser'
import { Container, PageHeader } from '@/components/shared/page-parts'
import { catalog } from '@/services/catalog'

export const metadata: Metadata = {
  title: 'Puppies',
  description: 'Browse Cavalier King Charles Spaniel and Shih Tzu puppies and make a personal enquiry.',
}

export default async function PuppiesPage({ searchParams }: { searchParams: Promise<{ breed?: string }> }) {
  await loadCatalog()
  const { breed } = await searchParams
  return (
    <>
      <PageHeader
        breadcrumbs={[{ label: 'Puppies' }]}
        eyebrow="Puppies"
        title="Meet our puppies"
        description="Browse current listings and send an enquiry for any puppy you'd like to know more about. Our team replies personally to every message."
      />
      <Container className="flex flex-col gap-10 py-12 md:py-16">
        <PuppyBrowser puppies={catalog.puppies()} breeds={catalog.breeds()} initialBreed={typeof breed === 'string' ? breed : undefined} />
      </Container>
    </>
  )
}
