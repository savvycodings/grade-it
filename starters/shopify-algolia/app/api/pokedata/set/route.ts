import { NextRequest } from "next/server"
import { pokedataClient } from "lib/pokedata"

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const setId = searchParams.get("set_id")

    if (!setId) {
      return Response.json({ error: "set_id parameter is required" }, { status: 400 })
    }

    const cards = await pokedataClient.getCardsInSet(setId)

    return Response.json(cards)
  } catch (error) {
    console.error("Pokedata set error:", error)
    return Response.json(
      { error: error instanceof Error ? error.message : "Failed to get cards in set" },
      { status: 500 }
    )
  }
}

