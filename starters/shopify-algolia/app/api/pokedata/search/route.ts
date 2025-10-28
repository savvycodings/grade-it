import { NextRequest } from "next/server"
import { type AssetType, type Language, pokedataClient } from "lib/pokedata"
import { getClientIP, rateLimit } from "lib/rate-limit"

// Cache for 5 minutes
export const revalidate = 300

export async function GET(request: NextRequest) {
  try {
    // Rate limit: 60 requests per 15 minutes per IP
    const clientIP = getClientIP(request)
    const rateLimitResult = rateLimit(clientIP, 60, 15 * 60 * 1000)

    if (!rateLimitResult.success) {
      return Response.json(
        { error: "Too many requests. Please try again later." },
        {
          status: 429,
          headers: {
            "X-RateLimit-Limit": "60",
            "X-RateLimit-Remaining": "0",
            "X-RateLimit-Reset": new Date(rateLimitResult.resetTime).toISOString(),
          },
        }
      )
    }

    const searchParams = request.nextUrl.searchParams
    const query = searchParams.get("query")
    const assetType = (searchParams.get("asset_type") || "CARD") as AssetType
    const language = searchParams.get("language") as Language | undefined

    if (!query) {
      return Response.json({ error: "Query parameter is required" }, { status: 400 })
    }

    const results = await pokedataClient.searchCards(query, assetType, language)

    // Add cache headers (5 minutes browser cache, 15 minutes CDN)
    return Response.json(results, {
      headers: {
        "Cache-Control": "public, s-maxage=900, stale-while-revalidate=300",
        "X-RateLimit-Limit": "60",
        "X-RateLimit-Remaining": rateLimitResult.remaining.toString(),
        "X-RateLimit-Reset": new Date(rateLimitResult.resetTime).toISOString(),
      },
    })
  } catch (error) {
    console.error("Pokedata search error:", error)
    return Response.json(
      { error: error instanceof Error ? error.message : "Failed to search cards" },
      { status: 500 }
    )
  }
}

