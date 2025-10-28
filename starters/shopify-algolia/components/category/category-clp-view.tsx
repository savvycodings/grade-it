import { notFound } from "next/navigation"
import { SearchParamsType } from "types"
import { getCollection } from "lib/algolia"
import { getProductsByCollectionTag } from "lib/algolia"
import { CategoryLandingPage } from "./category-landing-page"
import { SearchView } from "components/search-view"
import { getPageDisplayTypeByHandle } from "utils/get-page-display-type"
import { and, desc, eq } from "drizzle-orm"
import { getDb } from "lib/db"
import { productPrices } from "lib/db/schema"

interface CategoryCLPViewProps {
  params: { slug: string; page?: string }
  searchParams?: SearchParamsType
  basePath?: string
}

export async function CategoryCLPView({ params, basePath, searchParams = {} }: CategoryCLPViewProps) {
  const collection = await getCollection(params.slug)

  if (!collection) return notFound()

  const pageDisplayType = getPageDisplayTypeByHandle(params.slug)

  const shouldShowCLP = pageDisplayType === "CLP"

  if (!shouldShowCLP) {
    return <SearchView searchParams={searchParams} params={params} collection={collection} basePath={basePath} />
  }

  const products = await getProductsByCollectionTag(collection.handle, 20)

  // Fetch latest MASTERSET price for this collection title from product_prices
  let currentSetPrice: { value: number; currency: string; marketplace: string } | null = null
  try {
    const db = getDb()
    
    // Try exact match first
    let latest = await db
      .select()
      .from(productPrices)
      .where(
        and(
          eq(productPrices.productName, collection.title),
          eq(productPrices.assetType, "MASTERSET")
        )
      )
      .orderBy(desc(productPrices.recordedAt))
      .limit(1)

    // If no exact match, try case-insensitive and partial matches
    if (latest.length === 0) {
      const allPrices = await db
        .select()
        .from(productPrices)
        .where(eq(productPrices.assetType, "MASTERSET"))
        .orderBy(desc(productPrices.recordedAt))

      // Find matches that contain the collection title or vice versa
      const matches = allPrices.filter(price => {
        const priceName = price.productName.toLowerCase()
        const collectionTitle = collection.title.toLowerCase()
        
        // Try direct match first
        if (priceName === collectionTitle) return true
        
        // Try converting collection title from kebab-case to title case
        const titleCaseCollection = collection.title
          .split('-')
          .map(word => word.charAt(0).toUpperCase() + word.slice(1))
          .join(' ')
          .toLowerCase()
        
        if (priceName === titleCaseCollection) return true
        
        // Try partial matches
        return priceName.includes(collectionTitle) || 
               collectionTitle.includes(priceName) ||
               priceName.includes(titleCaseCollection) ||
               titleCaseCollection.includes(priceName)
      })

      if (matches.length > 0) {
        latest = [matches[0]]
      }
    }

    if (latest.length > 0) {
      const row = latest[0]
      currentSetPrice = {
        value: parseFloat(row.price as unknown as string),
        currency: (row.currency || "usd").toUpperCase(),
        marketplace: row.marketplace,
      }
    }
  } catch (error) {
    currentSetPrice = null
  }

  return <CategoryLandingPage collection={collection} products={products} basePath={basePath} currentSetPrice={currentSetPrice} />
}
