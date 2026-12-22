import { loadCatalog } from '@/services/live-catalog'
import {
  BreedsShowcase,
  FeaturedProducts,
  FeaturedPuppies,
  Hero,
  Introduction,
  JournalPreview,
  NewsletterBand,
  Promises,
  ShopCategories,
} from '@/components/home/home-sections'

export default async function HomePage() {
  await loadCatalog()
  return (
    <>
      <Hero />
      <Introduction />
      <FeaturedPuppies />
      <BreedsShowcase />
      <ShopCategories />
      <FeaturedProducts />
      <Promises />
      <JournalPreview />
      <NewsletterBand />
    </>
  )
}
