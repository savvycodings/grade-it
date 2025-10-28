import type { Metadata } from "next"
import { env } from "env.mjs"
import { SearchParamsType } from "types"
import { CategoryPLPView } from "components/category/category-plp-view"
import { isDemoMode } from "utils/demo-utils"
import { getCategories } from "lib/algolia"

export const runtime = "nodejs"
export const revalidate = 86400

export const dynamic = "force-dynamic"

interface ProductListingPageProps {
  searchParams: Promise<SearchParamsType>
  params: Promise<{ slug: string }>
}

export async function generateMetadata(props: ProductListingPageProps): Promise<Metadata> {
  const params = await props.params
  return {
    metadataBase: new URL(env.LIVE_URL!),
    title: `${params.slug} | Enterprise Commerce`,
    description: "In excepteur elit mollit in.",
  }
}

export async function generateStaticParams() {
  // Only pre-render top 10 categories at build time
  // Others generated on-demand (ISR)
  if (isDemoMode()) return []

  try {
    const { hits } = await getCategories({
      hitsPerPage: 10, // Changed from 50 to 10!
    })

    if (!hits || hits.length === 0) {
      console.log("⚠️ No categories found during build, returning empty array")
      return []
    }

    return hits.map(({ handle }) => ({ slug: handle }))
  } catch (error) {
    console.error("❌ Error in generateStaticParams for categories:", error)
    return [] // Return empty array to allow build to continue
  }
}

export default async function ProductListingPage(props: ProductListingPageProps) {
  const params = await props.params
  const searchParams = await props.searchParams

  return <CategoryPLPView params={params} searchParams={searchParams} />
}
