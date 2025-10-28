import { NextRequest } from "next/server"
import { priceService } from "lib/db/price-service"

// Cache for 5 minutes (300 seconds)
export const revalidate = 300
// Mark as dynamic to prevent static generation during build
export const dynamic = 'force-dynamic'

// Add runtime caching
const runtimeCache = new Map<string, { data: any, timestamp: number }>()
const CACHE_TTL = 5 * 60 * 1000 // 5 minutes

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const productsParam = searchParams.get("products")
    const days = parseInt(searchParams.get("days") || "7")

    if (!productsParam) {
      return Response.json({ error: "products parameter is required" }, { status: 400 })
    }

    // Parse comma-separated product names
    const productNames = productsParam.split(',').map(p => p.trim())
    const cacheKey = `${productNames.sort().join(',')}-${days}`
    
    // Check runtime cache first
    const now = Date.now()
    const cached = runtimeCache.get(cacheKey)
    if (cached && (now - cached.timestamp) < CACHE_TTL) {
      return Response.json(cached.data, {
        headers: {
          'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=60',
          'X-Cache': 'HIT',
        },
      })
    }
    
    // Use PriceService which now has multi-layer caching
    const valueHistory = await priceService.getProductValueHistory(productNames, days)
    
    // Cache the result
    runtimeCache.set(cacheKey, { data: valueHistory, timestamp: now })
    
    // Add cache headers (5 minutes browser cache, 1 hour CDN)
    return Response.json(valueHistory, {
      headers: {
        'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=60',
        'X-Cache': 'MISS',
      },
    })
  } catch (error) {
    console.error("❌ API Route error fetching product value history:", error)
    return Response.json(
      { error: error instanceof Error ? error.message : "Failed to get product value history" },
      { status: 500 }
    )
  }
}

