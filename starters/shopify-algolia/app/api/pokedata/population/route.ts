import { NextRequest } from "next/server"
import { pokedataClient } from "lib/pokedata"

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const id = searchParams.get("id")

    if (!id) {
      return Response.json({ error: "ID parameter is required" }, { status: 400 })
    }

    const population = await pokedataClient.getCardPopulation(id)

    return Response.json(population)
  } catch (error) {
    console.error("Pokedata population error:", error)
    return Response.json(
      { error: error instanceof Error ? error.message : "Failed to get card population" },
      { status: 500 }
    )
  }
}

