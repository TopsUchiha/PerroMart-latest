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

export default function HomePage() {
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
