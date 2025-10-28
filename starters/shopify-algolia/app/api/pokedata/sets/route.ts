import { NextRequest } from "next/server"
import { type Language, pokedataClient } from "lib/pokedata"

// Cache for 1 day (sets don't change often)
export const revalidate = 86400

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const language = searchParams.get("language") as Language | undefined

    // console.log(`🌐 API Route: GET /api/pokedata/sets`)
    // console.log(`🌐 Request params:`, { language })

    const sets = await pokedataClient.getAllSets(language)
    
    // console.log(`✅ API Route returning ${sets.length} sets`)
    
    // Add cache headers (1 day browser cache, 7 days CDN)
    return Response.json(sets, {
      headers: {
        'Cache-Control': 'public, s-maxage=604800, stale-while-revalidate=86400',
      },
    })
  } catch (error) {
    console.error("❌ API Route error fetching sets:", error)
    return Response.json(
      { error: error instanceof Error ? error.message : "Failed to get sets" },
      { status: 500 }
    )
  }
}

