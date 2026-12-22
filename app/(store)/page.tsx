import { HomeReviews } from '@/components/home/home-reviews'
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

export default async function HomePage({ searchParams }: { searchParams: Promise<{ review?: string }> }) {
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
      <HomeReviews status={(await searchParams).review} />
      <JournalPreview />
      <NewsletterBand />
    </>
  )
}
