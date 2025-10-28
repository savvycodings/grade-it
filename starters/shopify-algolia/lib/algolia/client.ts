import {
  algoliasearch,
  type BatchProps,
  type BrowseProps,
  type DeleteObjectsOptions,
  type GetRecommendationsParams,
  type PartialUpdateObjectsOptions,
  type SearchForFacetValuesProps,
  type SearchMethodParams,
  type SearchResponse,
  type SearchSingleIndexProps,
} from "algoliasearch"

import { env } from "env.mjs"

import { FilterBuilder } from "./filter-builder"

const algoliaClient = (args: { applicationId: string; apiKey: string }) => {
  return algoliasearch(args.applicationId, args.apiKey)
}

export const algolia = (args: { applicationId: string; apiKey: string }) => {
  const client = algoliaClient(args)
  const recommendationClient = client.initRecommend()

  return {
    search: async <T extends Record<string, any>>(args: SearchSingleIndexProps) => search<T>(args, client),
    getAllResults: async <T extends Record<string, any>>(args: BrowseProps) => getAllResults<T>(client, args),
    update: async (args: PartialUpdateObjectsOptions) => {
      const transformedArgs = {
        ...args,
        objects: args.objects.map((obj) => ({
          ...obj,
          objectID: obj.objectID || obj.id?.toString() || obj.id,
        })),
      }
      return updateObjects(transformedArgs, client)
    },
    batchUpdate: async (args: BatchProps) => batchUpdate(args, client),
    delete: async (args: DeleteObjectsOptions) => deleteObjects(args, client),
    create: async (args: PartialUpdateObjectsOptions) => createObjects(args, client),
    multiSearch: async <T extends Record<string, any>>(args: SearchMethodParams) => multiSearch<T>(args, client),
    getRecommendations: async (args: GetRecommendationsParams) => getRecommendations(recommendationClient, args),
    getFacetValues: async (args: SearchForFacetValuesProps) => getFacetValues(client, args),
    filterBuilder: () => new FilterBuilder(),
    mapIndexToSort,
  }
}

const search = async <T extends Record<string, any>>(
  args: SearchSingleIndexProps,
  client: ReturnType<typeof algoliaClient>
) => {
  // Log every Algolia query
  const params: any = typeof args.searchParams === 'string' ? { query: args.searchParams } : args.searchParams || {}
  console.log('🔍 Algolia Query:', {
    index: args.indexName,
    query: params.query || '(empty)',
    filters: params.filters || '(none)',
    hitsPerPage: params.hitsPerPage,
    timestamp: new Date().toISOString(),
    stack: new Error().stack?.split('\n')[2]?.trim() // Show caller
  })
  
  return client.searchSingleIndex<T>(args)
}

const getAllResults = async <T extends Record<string, any>>(
  client: ReturnType<typeof algoliaClient>,
  args: BrowseProps
) => {
  const allHits: T[] = []
  let totalPages: number
  let cursor: string | undefined

  do {
    const {
      hits,
      nbPages,
      cursor: nextCursor,
    } = await client.browse<T>({
      ...args,
      browseParams: {
        ...args.browseParams,
        hitsPerPage: 1000,
        cursor,
      },
    })
    allHits.push(...hits)
    totalPages = nbPages || 0
    cursor = nextCursor
  } while (cursor)

  return { hits: allHits, totalPages }
}

const batchUpdate = async (args: BatchProps, client: ReturnType<typeof algoliaClient>) => {
  return client.batch(args)
}

const updateObjects = async (args: PartialUpdateObjectsOptions, client: ReturnType<typeof algoliaClient>) => {
  return client.partialUpdateObjects(args)
}

const deleteObjects = async (args: DeleteObjectsOptions, client: ReturnType<typeof algoliaClient>) => {
  return client.deleteObjects(args)
}

const createObjects = async (args: PartialUpdateObjectsOptions, client: ReturnType<typeof algoliaClient>) => {
  return client.partialUpdateObjects({
    ...args,
    createIfNotExists: true,
  })
}

const multiSearch = async <T extends Record<string, any>>(
  args: SearchMethodParams,
  client: ReturnType<typeof algoliaClient>
) => {
  // Log multi-search queries
  console.log('🔍 Algolia Multi-Search:', {
    queries: args.requests?.length || 0,
    indexes: args.requests?.map(r => r.indexName),
    timestamp: new Date().toISOString()
  })
  
  return client.search<T>(args) as Promise<{ results: SearchResponse<T>[] }>
}

const getRecommendations = async (
  client: ReturnType<ReturnType<typeof algoliaClient>["initRecommend"]>,
  args: GetRecommendationsParams
) => {
  return client.getRecommendations(args)
}

const getFacetValues = async (client: ReturnType<typeof algoliaClient>, args: SearchForFacetValuesProps) => {
  return client.searchForFacetValues(args)
}
export type SortType =
  | "minPrice:desc"
  | "minPrice:asc"
  | "avgRating:desc"
  | "updatedAtTimestamp:asc"
  | "updatedAtTimestamp:desc"

const mapIndexToSort = (index: string, sortOption: SortType) => {
  // Only price sorting is enabled with replica indexes
  switch (sortOption) {
    case "minPrice:desc":
      return `${index}_price_desc`
    case "minPrice:asc":
      return `${index}_price_asc`
    default:
      return index
  }
}

export const searchClient: ReturnType<typeof algolia> = algolia({
  applicationId: env.ALGOLIA_APP_ID || "",

  apiKey: env.ALGOLIA_WRITE_API_KEY || "",
})
