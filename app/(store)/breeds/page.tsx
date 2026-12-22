import { loadCatalog } from '@/services/live-catalog'
import type { Metadata } from 'next'
import { BreedCard } from '@/components/breeds/breed-card'
import { Container, PageHeader } from '@/components/shared/page-parts'
import { catalog } from '@/services/catalog'

export const metadata: Metadata = {
  title: 'Dog Breeds',
  description: 'Learn about the Cavalier King Charles Spaniel and the Shih Tzu — temperament, size, coat and grooming.',
}

export default async function BreedsPage() {
  await loadCatalog()
  const breeds = catalog.breeds()
  return (
    <>
      <PageHeader
        breadcrumbs={[{ label: 'Dog Breeds' }]}
        eyebrow="Breed directory"
        title="Get to know our breeds"
        description="Temperament, size, coat care and daily life — everything to consider before welcoming a puppy home."
      />
      <Container className="grid gap-6 py-12 md:grid-cols-2 md:py-16">
        {breeds.map((b) => (
          <BreedCard key={b.id} breed={b} availableCount={catalog.puppiesByBreed(b.id).filter((p) => p.status === 'available').length} />
        ))}
      </Container>
    </>
  )
}
