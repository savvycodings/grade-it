import { BUCKETS } from "constants/index"
import { AnnouncementBar } from "app/(browse)/home/_components/announcement-bar"
import { HeroSection } from "app/(browse)/home/_components/hero-section"
import { EnterpriseCategoriesSection } from "app/(browse)/home/_components/enterprise-categories-section"
import { ModernNewArrivalsSection } from "app/(browse)/home/_components/modern-new-arrivals-section"
import { SetsValueSection } from "app/(browse)/home/_components/sets-value-section"
import { PremiumCardsShowcase } from "app/(browse)/home/_components/premium-cards-showcase"
import { getFeaturedProducts } from "lib/algolia"

export const revalidate = 86400

// Allow dynamic rendering if database is unavailable during build
export const dynamic = "auto"

export const dynamicParams = true

export default async function Homepage(_props: { params: Promise<{ bucket: string }> }) {
  const results = await getFeaturedProducts()

  return (
    <div className="flex w-full flex-col">
      <AnnouncementBar />
      <HeroSection />
      <SetsValueSection />
      <ModernNewArrivalsSection products={results} />
      <PremiumCardsShowcase />
      <EnterpriseCategoriesSection />
    </div>
  )
}

export async function generateStaticParams() {
  return BUCKETS.HOME.map((bucket) => ({ bucket }))
}
