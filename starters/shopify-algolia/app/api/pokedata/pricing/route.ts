import { NextRequest } from "next/server"
import { type AssetType, pokedataClient } from "lib/pokedata"

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const id = searchParams.get("id")
    const assetType = (searchParams.get("asset_type") || "CARD") as AssetType

    if (!id) {
      return Response.json({ error: "ID parameter is required" }, { status: 400 })
    }

    const pricing = await pokedataClient.getCardPricing(id, assetType)

    return Response.json(pricing)
  } catch (error) {
    console.error("Pokedata pricing error:", error)
    return Response.json(
      { error: error instanceof Error ? error.message : "Failed to get card pricing" },
      { status: 500 }
    )
  }
}

