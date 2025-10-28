import { pokedataClient } from "lib/pokedata"

export async function GET() {
  try {
    const account = await pokedataClient.getAccountStatus()
    return Response.json(account)
  } catch (error) {
    console.error("Pokedata account error:", error)
    return Response.json(
      { error: error instanceof Error ? error.message : "Failed to get account status" },
      { status: 500 }
    )
  }
}

