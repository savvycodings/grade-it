/**
 * Neon-based data layer (replaces Algolia)
 * Maintains the same API as the original lib/algolia/index.ts
 */

import { unstable_cache } from "next/cache"
import {
  getDemoCategories,
  getDemoProductReviews,
  getDemoProducts,
  getDemoSingleCategory,
  getDemoSingleProduct,
  isDemoMode,
} from "utils/demo-utils"
import type { Review } from "lib/reviews/types"
import type { PlatformCollection } from "lib/shopify/types"
import { HITS_PER_PAGE } from "constants/index"
import type { CommerceProduct } from "types"
import type { FilterParams, SearchParams } from "lib/db/neon-search"
import { getFacetValues as getFacetsFromNeon, searchCollections, searchProducts, searchReviews } from "lib/db/neon-search"
import { getDb } from "lib/db"
import { collections, products, reviews as reviewsTable } from "lib/db/schema"
import { and, desc, eq, inArray } from "drizzle-orm"

const db = getDb()

// Helper: convert filter string to FilterParams object
function parseFilters(filterString: string): FilterParams {
  const filters: FilterParams = {}

  if (!filterString) return filters

  // Parse Algolia-style filter strings like "vendor:Pokémon AND minPrice>=10"
  const parts = filterString.split(" AND ")

  for (const part of parts) {
    if (part.includes("vendor:")) {
      const vendor = part.replace("vendor:", "").replace(/"/g, "").trim()
      filters.vendor = filters.vendor || []
      filters.vendor.push(vendor)
    } else if (part.includes("collections.handle:")) {
      const handle = part.replace("collections.handle:", "").replace(/"/g, "").trim()
      filters.collections = filters.collections || []
      filters.collections.push(handle)
    } else if (part.includes("minPrice>=")) {
      filters.minPrice = parseFloat(part.replace("minPrice>=", ""))
    } else if (part.includes("minPrice<=")) {
      filters.maxPrice = parseFloat(part.replace("minPrice<=", ""))
    } else if (part.includes("avgRating>=")) {
      filters.rating = parseFloat(part.replace("avgRating>=", ""))
    } else if (part.includes("availableForSale:")) {
      filters.availableForSale = part.includes("true")
    } else if (part.includes("product_type:")) {
      const type = part.replace("product_type:", "").replace(/"/g, "").trim()
      filters.productType = filters.productType || []
      filters.productType.push(type)
    }
  }

  return filters
}

// Helper: map sort string to SearchParams sortBy
function mapSortBy(sortString: string): SearchParams["sortBy"] {
  switch (sortString) {
    case "price:asc":
    case "minPrice:asc":
      return "price_asc"
    case "price:desc":
    case "minPrice:desc":
      return "price_desc"
    case "updatedAtTimestamp:asc":
    case "newest":
      return "newest"
    case "avgRating:desc":
      return "rating"
    case "title:asc":
      return "title_asc"
    case "title:desc":
      return "title_desc"
    default:
      return "relevance"
  }
}

export const getProduct = unstable_cache(
  async (handle: string) => {
    if (isDemoMode()) return getDemoSingleProduct(handle)

    const result = await db
      .select()
      .from(products)
      .where(eq(products.handle, handle))
      .limit(1)

    if (!result || result.length === 0) return null

    const product = result[0]
    return {
      ...product,
      id: product.shopifyId,
      availableForSale: product.availableForSale === 1,
      minPrice: product.minPrice ? parseFloat(product.minPrice) : undefined,
      maxPrice: product.maxPrice ? parseFloat(product.maxPrice) : undefined,
      featuredImage: product.featuredImage as any,
      images: product.images as any,
      variants: product.variants as any,
      seo: product.seo as any,
      collections: product.collections as any,
      hierarchicalCategories: product.hierarchicalCategories as any,
      tags: product.tags || [],
    } as unknown as CommerceProduct
  },
  ["product-by-handle"],
  { revalidate: 604800, tags: ["products"] } // 7 days
)

export const getProducts = unstable_cache(
  async (options: { hitsPerPage?: number } = {}) => {
    if (isDemoMode()) return getDemoProducts()

    const response = await searchProducts({
      hitsPerPage: options.hitsPerPage || 50,
    })

    return response
  },
  ["search-products"],
  { revalidate: 604800, tags: ["products"] } // 7 days
)

export const getFeaturedProducts = unstable_cache(
  async () => {
    if (isDemoMode()) return getDemoProducts().hits.slice(0, 10)

    const response = await searchProducts({
      hitsPerPage: 10,
      sortBy: "newest",
    })

    return response.hits
  },
  ["featured-products"],
  { revalidate: 604800, tags: ["products"] } // 7 days
)

export const getAllProducts = async (options?: any) => {
  if (isDemoMode()) return getDemoProducts()

  const response = await searchProducts({
    hitsPerPage: 1000,
  })

  return response
}

export const getSimilarProducts = unstable_cache(
  async (collection: string | undefined, objectID: string) => {
    const limit = 8
    if (!collection) return []

    if (isDemoMode()) return getDemoProducts().hits.slice(0, limit)

    // Get products from the same collection, excluding current product
    const response = await searchProducts({
      filters: {
        collections: [collection],
      },
      hitsPerPage: limit + 1,
    })

    return response.hits.filter((p) => p.id !== objectID).slice(0, limit)
  },
  ["similar-products"],
  { revalidate: 604800, tags: ["products", "recommendations"] } // 7 days
)

export const getNewestProducts = unstable_cache(
  async () => {
    if (isDemoMode()) return getDemoProducts().hits.slice(0, 8)

    const response = await searchProducts({
      sortBy: "newest",
      hitsPerPage: 8,
    })

    return response.hits
  },
  ["newest-products"],
  { revalidate: 604800, tags: ["products"] } // 7 days
)

export const getCollection = unstable_cache(
  async (slug: string) => {
    if (isDemoMode()) return getDemoSingleCategory(slug)

    const result = await db
      .select()
      .from(collections)
      .where(eq(collections.handle, slug))
      .limit(1)

    if (!result || result.length === 0) return null

    const collection = result[0]
    return {
      ...collection,
      id: collection.shopifyId,
      image: collection.image as any,
      seo: collection.seo as any,
    } as unknown as PlatformCollection
  },
  ["category-by-handle"],
  { revalidate: 604800, tags: ["categories"] } // 7 days
)

export const getProductReviews = unstable_cache(
  async (handle: string, { page = 0, limit = 10 } = { page: 0, limit: 10 }) => {
    if (isDemoMode()) return getDemoProductReviews()

    return await searchReviews(handle, { page, limit })
  },
  ["product-reviews-by-handle"],
  { revalidate: 604800, tags: ["reviews"] } // 7 days
)

export const getAllReviews = async (options: any = {}) => {
  if (isDemoMode()) return getDemoProductReviews()

  const allReviews = await db
    .select()
    .from(reviewsTable)
    .where(and(eq(reviewsTable.published, 1), eq(reviewsTable.hidden, 0)))
    .orderBy(desc(reviewsTable.createdAt))

  const transformedReviews = allReviews.map((hit) => ({
    ...hit,
    verified: hit.verified === 1,
    published: hit.published === 1,
    hidden: hit.hidden === 1,
    featured: hit.featured === 1,
    reviewer: hit.reviewer as any,
    created_at: hit.createdAtString,
  })) as unknown as Review[]

  return {
    reviews: transformedReviews,
    totalPages: 1,
  }
}

export const updateProducts = async (productsToUpdate: Partial<CommerceProduct>[]) => {
  if (isDemoMode()) return
  // Products are synced from Shopify, not updated manually
  console.log("Products are synced from Shopify via shopify-sync.ts")
}

export const updateReviews = async (reviewsToUpdate: Review[]) => {
  if (isDemoMode()) return
  // Reviews can be updated if needed
  console.log("Reviews update not implemented yet")
}

export const getCategories = unstable_cache(
  async (options: { hitsPerPage?: number } = {}) => {
    if (isDemoMode()) return getDemoCategories()

    const response = await searchCollections({
      hitsPerPage: options.hitsPerPage || 50,
    })

    return response
  },
  ["search-categories"],
  { revalidate: 604800, tags: ["categories"] } // 7 days
)

export const updateCategories = unstable_cache(
  async (categoriesToUpdate: PlatformCollection[]) => {
    if (isDemoMode()) return
    // Categories are synced from Shopify
    console.log("Categories are synced from Shopify via shopify-sync.ts")
  },
  ["update-categories"],
  { revalidate: 604800, tags: ["categories"] } // 7 days
)

export const deleteCategories = async (ids: string[]) => {
  if (isDemoMode()) return
  await db.delete(collections).where(inArray(collections.shopifyId, ids))
}

export const deleteProducts = async (ids: string[]) => {
  if (isDemoMode()) return
  await db.delete(products).where(inArray(products.shopifyId, ids))
}

export const getFilteredProducts = unstable_cache(
  async (
    query: string,
    sortBy: string,
    page: number,
    filters: string,
    collectionHandle?: string,
    hasVendorFilter: boolean = false
  ) => {
    if (isDemoMode()) return getDemoProducts()

    try {
      const parsedFilters = parseFilters(filters)

      // Add collection filter if specified
      if (collectionHandle) {
        parsedFilters.collections = parsedFilters.collections || []
        if (!parsedFilters.collections.includes(collectionHandle)) {
          parsedFilters.collections.push(collectionHandle)
        }
      }

      // Main search
      const response = await searchProducts({
        query,
        filters: parsedFilters,
        sortBy: mapSortBy(sortBy),
        page: page - 1,
        hitsPerPage: HITS_PER_PAGE,
      })

      // Get facets (for filters sidebar)
      const vendorFacets = await getFacetsFromNeon("vendor", query)
      const productTypeFacets = await getFacetsFromNeon("productType", query)

      const facetDistribution = {
        vendor: Object.fromEntries(vendorFacets.map((f) => [f.value, f.count])),
        product_type: Object.fromEntries(productTypeFacets.map((f) => [f.value, f.count])),
      }

      return {
        hits: response.hits,
        totalPages: response.nbPages,
        facetDistribution,
        totalHits: response.nbHits,
        independentFacetDistribution: facetDistribution,
      }
    } catch (err) {
      console.error("Error in getFilteredProducts:", err)
      return {
        hits: [],
        totalPages: 0,
        facetDistribution: {},
        totalHits: 0,
        independentFacetDistribution: {},
      }
    }
  },
  ["filtered-products"],
  { revalidate: 604800, tags: ["search", "products"] } // 7 days
)

export const getFacetValues = unstable_cache(
  async ({ indexName, facetName }: { indexName: string; facetName: string }) => {
    if (isDemoMode()) return []

    const facets = await getFacetsFromNeon(facetName)
    return facets.map((f) => f.value)
  },
  ["facet-values"],
  { revalidate: 604800, tags: ["facets"] } // 7 days
)

export const getProductsByCollectionTag = unstable_cache(
  async (tag: string, limit: number = 10) => {
    if (isDemoMode()) return getDemoProducts().hits.slice(0, limit)

    const response = await searchProducts({
      filters: {
        collections: [tag],
      },
      hitsPerPage: limit,
    })

    return response.hits
  },
  ["products-by-collection-tag"],
  { revalidate: 604800, tags: ["products"] } // 7 days
)

