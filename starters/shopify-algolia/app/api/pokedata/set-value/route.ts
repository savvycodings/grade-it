import { NextRequest } from "next/server"
import { pokedataClient } from "lib/pokedata"

// Cache for 5 minutes
export const revalidate = 300

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const setName = searchParams.get("setName")
    const days = parseInt(searchParams.get("days") || "7")

    // console.log(`🌐 API Route: GET /api/pokedata/set-value`)
    // console.log(`🌐 Request params:`, { setName, days })

    if (!setName) {
      // console.log(`❌ Missing setName parameter`)
      return Response.json({ error: "setName parameter is required" }, { status: 400 })
    }

    // console.log(`🚀 Calling pokedataClient.getSetValueHistory for "${setName}"`)
    const valueHistory = await pokedataClient.getSetValueHistory(setName, days)
    
    // console.log(`✅ API Route returning ${valueHistory.length} data points`)
    
    // Add cache headers (5 minutes browser cache, 1 hour CDN)
    return Response.json(valueHistory, {
      headers: {
        'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=300',
      },
    })
  } catch (error) {
    console.error("❌ API Route error fetching set value history:", error)
    return Response.json(
      { error: error instanceof Error ? error.message : "Failed to get set value history" },
      { status: 500 }
    )
  }
}
