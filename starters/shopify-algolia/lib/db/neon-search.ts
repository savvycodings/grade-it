/**
 * Neon-based search service using pg_search with BM25 indexing
 * Replaces Algolia for full-text search, filtering, and faceting
 */

import { and, asc, desc, eq, gte, inArray, lte, or, sql, type SQL } from "drizzle-orm"
import type { CommerceProduct } from "types"
import type { PlatformCollection } from "lib/shopify/types"
import type { Review as ReviewType } from "lib/reviews/types"
import { getDb } from "./index"
import { collections, products, reviews } from "./schema"

const db = getDb()

export interface SearchParams {
  query?: string
  filters?: FilterParams
  sortBy?: "relevance" | "price_asc" | "price_desc" | "newest" | "rating" | "title_asc" | "title_desc"
  page?: number
  hitsPerPage?: number
  attributesToRetrieve?: string[]
}

export interface FilterParams {
  vendor?: string[]
  productType?: string[]
  minPrice?: number
  maxPrice?: number
  availableForSale?: boolean
  rating?: number
  collections?: string[]
  tags?: string[]
  hierarchicalCategories?: {
    lvl0?: string[]
    lvl1?: string[]
    lvl2?: string[]
  }
}

export interface SearchResponse<T> {
  hits: T[]
  nbHits: number
  page: number
  nbPages: number
  hitsPerPage: number
  processingTimeMS: number
}

export interface FacetValue {
  value: string
  count: number
  highlighted?: string
}

/**
 * Full-text search for products using BM25
 */
export async function searchProducts(params: SearchParams): Promise<SearchResponse<CommerceProduct>> {
  console.log("🔎 searchProducts called with params:", JSON.stringify(params, null, 2))
  const startTime = Date.now()
  const page = params.page || 0
  const hitsPerPage = params.hitsPerPage || 20
  const offset = page * hitsPerPage

  // Build WHERE conditions
  const conditions: SQL[] = []

  // Full-text search using BM25
  if (params.query && params.query.trim()) {
    const tsQuery = params.query
      .trim()
      .split(/\s+/)
      .map((word) => `${word}:*`)
      .join(" & ")

    conditions.push(
      sql`to_tsvector('english', COALESCE(${products.title}, '') || ' ' || COALESCE(${products.description}, '') || ' ' || COALESCE(${products.vendor}, '')) @@ to_tsquery('english', ${tsQuery})`
    )
  }

  // Apply filters
  if (params.filters) {
    if (params.filters.vendor && params.filters.vendor.length > 0) {
      conditions.push(inArray(products.vendor, params.filters.vendor))
    }
    if (params.filters.productType && params.filters.productType.length > 0) {
      conditions.push(inArray(products.productType, params.filters.productType))
    }
    if (params.filters.minPrice !== undefined) {
      conditions.push(gte(products.minPrice, params.filters.minPrice.toString()))
    }
    if (params.filters.maxPrice !== undefined) {
      conditions.push(lte(products.maxPrice, params.filters.maxPrice.toString()))
    }
    if (params.filters.availableForSale !== undefined) {
      conditions.push(eq(products.availableForSale, params.filters.availableForSale ? 1 : 0))
    }
    if (params.filters.rating !== undefined) {
      conditions.push(gte(products.avgRating, params.filters.rating))
    }
    if (params.filters.collections && params.filters.collections.length > 0) {
      // JSON contains check for collections array
      console.log("🔍 Filtering by collections:", params.filters.collections)
      const collectionChecks = params.filters.collections.map(
        (handle) => sql`${products.collections}::jsonb @> ${JSON.stringify([handle])}::jsonb`
      )
      conditions.push(or(...collectionChecks)!)
    }
    if (params.filters.tags && params.filters.tags.length > 0) {
      conditions.push(sql`${products.tags} && ARRAY[${sql.raw(params.filters.tags.map((t) => `'${t.replace(/'/g, "''")}'`).join(","))}]`)
    }
    if (params.filters.hierarchicalCategories) {
      const hc = params.filters.hierarchicalCategories
      if (hc.lvl0 && hc.lvl0.length > 0) {
        const lvl0Checks = hc.lvl0.map((val) => sql`${products.hierarchicalCategories}->>'lvl0' = ${val}`)
        conditions.push(or(...lvl0Checks)!)
      }
      if (hc.lvl1 && hc.lvl1.length > 0) {
        const lvl1Checks = hc.lvl1.map((val) => sql`${products.hierarchicalCategories}->>'lvl1' = ${val}`)
        conditions.push(or(...lvl1Checks)!)
      }
      if (hc.lvl2 && hc.lvl2.length > 0) {
        const lvl2Checks = hc.lvl2.map((val) => sql`${products.hierarchicalCategories}->>'lvl2' = ${val}`)
        conditions.push(or(...lvl2Checks)!)
      }
    }
  }

  // Build ORDER BY
  let orderBy
  switch (params.sortBy) {
    case "price_asc":
      orderBy = asc(products.minPrice)
      break
    case "price_desc":
      orderBy = desc(products.minPrice)
      break
    case "newest":
      orderBy = desc(products.updatedAtTimestamp)
      break
    case "rating":
      orderBy = desc(products.avgRating)
      break
    case "title_asc":
      orderBy = asc(products.title)
      break
    case "title_desc":
      orderBy = desc(products.title)
      break
    case "relevance":
    default:
      // BM25 relevance score (only if query exists)
      if (params.query && params.query.trim()) {
        const tsQuery = params.query
          .trim()
          .split(/\s+/)
          .map((word) => `${word}:*`)
          .join(" & ")
        orderBy = sql`ts_rank_cd(to_tsvector('english', COALESCE(${products.title}, '') || ' ' || COALESCE(${products.description}, '') || ' ' || COALESCE(${products.vendor}, '')), to_tsquery('english', ${tsQuery})) DESC`
      } else {
        orderBy = desc(products.updatedAtTimestamp)
      }
      break
  }

  // Execute query
  const whereClause = conditions.length > 0 ? and(...conditions) : undefined

  const [hits, countResult] = await Promise.all([
    db
      .select()
      .from(products)
      .where(whereClause)
      .orderBy(orderBy)
      .limit(hitsPerPage)
      .offset(offset),
    db
      .select({ count: sql<number>`count(*)` })
      .from(products)
      .where(whereClause),
  ])

  const totalCount = Number(countResult[0]?.count || 0)
  const nbPages = Math.ceil(totalCount / hitsPerPage)

  // Transform to CommerceProduct format
  const transformedHits = hits.map((hit) => ({
    ...hit,
    id: hit.shopifyId,
    availableForSale: hit.availableForSale === 1,
    minPrice: hit.minPrice ? parseFloat(hit.minPrice) : undefined,
    maxPrice: hit.maxPrice ? parseFloat(hit.maxPrice) : undefined,
    featuredImage: hit.featuredImage as any,
    images: hit.images as any,
    variants: hit.variants as any,
    seo: hit.seo as any,
    collections: hit.collections as any,
    hierarchicalCategories: hit.hierarchicalCategories as any,
    tags: hit.tags || [],
  })) as unknown as CommerceProduct[]

  return {
    hits: transformedHits,
    nbHits: totalCount,
    page,
    nbPages,
    hitsPerPage,
    processingTimeMS: Date.now() - startTime,
  }
}

/**
 * Search collections
 */
export async function searchCollections(params: SearchParams): Promise<SearchResponse<PlatformCollection>> {
  const startTime = Date.now()
  const page = params.page || 0
  const hitsPerPage = params.hitsPerPage || 20
  const offset = page * hitsPerPage

  const conditions: SQL[] = []

  if (params.query && params.query.trim()) {
    const tsQuery = params.query
      .trim()
      .split(/\s+/)
      .map((word) => `${word}:*`)
      .join(" & ")

    conditions.push(
      sql`to_tsvector('english', COALESCE(${collections.title}, '') || ' ' || COALESCE(${collections.description}, '')) @@ to_tsquery('english', ${tsQuery})`
    )
  }

  const whereClause = conditions.length > 0 ? and(...conditions) : undefined

  const [hits, countResult] = await Promise.all([
    db
      .select()
      .from(collections)
      .where(whereClause)
      .orderBy(desc(collections.updatedAtTimestamp))
      .limit(hitsPerPage)
      .offset(offset),
    db
      .select({ count: sql<number>`count(*)` })
      .from(collections)
      .where(whereClause),
  ])

  const totalCount = Number(countResult[0]?.count || 0)
  const nbPages = Math.ceil(totalCount / hitsPerPage)

  const transformedHits = hits.map((hit) => ({
    ...hit,
    id: hit.shopifyId,
    image: hit.image as any,
    seo: hit.seo as any,
  })) as unknown as PlatformCollection[]

  return {
    hits: transformedHits,
    nbHits: totalCount,
    page,
    nbPages,
    hitsPerPage,
    processingTimeMS: Date.now() - startTime,
  }
}

/**
 * Get facet values for filtering
 */
export async function getFacetValues(
  facetName: string,
  searchQuery?: string
): Promise<FacetValue[]> {
  const conditions: SQL[] = []

  if (searchQuery && searchQuery.trim()) {
    const tsQuery = searchQuery
      .trim()
      .split(/\s+/)
      .map((word) => `${word}:*`)
      .join(" & ")

    conditions.push(
      sql`to_tsvector('english', COALESCE(${products.title}, '') || ' ' || COALESCE(${products.description}, '') || ' ' || COALESCE(${products.vendor}, '')) @@ to_tsquery('english', ${tsQuery})`
    )
  }

  const whereClause = conditions.length > 0 ? and(...conditions) : undefined

  if (facetName === "vendor") {
    const results = await db
      .select({
        value: products.vendor,
        count: sql<number>`count(*)`,
      })
      .from(products)
      .where(whereClause)
      .groupBy(products.vendor)
      .orderBy(desc(sql<number>`count(*)`))

    return results
      .filter((r) => r.value)
      .map((r) => ({
        value: r.value!,
        count: Number(r.count),
      }))
  }

  if (facetName === "productType" || facetName === "product_type") {
    const results = await db
      .select({
        value: products.productType,
        count: sql<number>`count(*)`,
      })
      .from(products)
      .where(whereClause)
      .groupBy(products.productType)
      .orderBy(desc(sql<number>`count(*)`))

    return results
      .filter((r) => r.value)
      .map((r) => ({
        value: r.value!,
        count: Number(r.count),
      }))
  }

  return []
}

/**
 * Search reviews
 */
export async function searchReviews(
  productHandle: string,
  options: { page?: number; limit?: number } = {}
): Promise<{ reviews: ReviewType[]; total: number }> {
  const page = options.page || 0
  const limit = options.limit || 10
  const offset = page * limit

  const [hits, countResult] = await Promise.all([
    db
      .select()
      .from(reviews)
      .where(
        and(
          eq(reviews.productHandle, productHandle),
          eq(reviews.published, 1),
          eq(reviews.hidden, 0)
        )
      )
      .orderBy(desc(reviews.createdAt))
      .limit(limit)
      .offset(offset),
    db
      .select({ count: sql<number>`count(*)` })
      .from(reviews)
      .where(
        and(
          eq(reviews.productHandle, productHandle),
          eq(reviews.published, 1),
          eq(reviews.hidden, 0)
        )
      ),
  ])

  const total = Number(countResult[0]?.count || 0)

  const transformedHits = hits.map((hit) => ({
    ...hit,
    verified: hit.verified === 1,
    published: hit.published === 1,
    hidden: hit.hidden === 1,
    featured: hit.featured === 1,
    reviewer: hit.reviewer as any,
    created_at: hit.createdAtString,
  })) as unknown as ReviewType[]

  return {
    reviews: transformedHits,
    total,
  }
}

