import { NextRequest, NextResponse } from "next/server"
import redirects from "../../../lib/redirects/redirects.json"

// Cache for 1 day (redirects rarely change)
export const revalidate = 86400

type RedirectEntry = {
  destination: string
  permanent: boolean
}

export function GET(request: NextRequest) {
  const pathname = request.nextUrl.searchParams.get("pathname")

  if (!pathname) {
    return new Response("Bad Request", { status: 400 })
  }

  const redirect = (redirects as Record<string, RedirectEntry>)[pathname]

  if (!redirect) {
    return new Response("No redirect", { status: 400 })
  }

  // Add cache headers (1 day browser cache, 7 days CDN)
  return NextResponse.json(redirect, {
    headers: {
      'Cache-Control': 'public, s-maxage=604800, stale-while-revalidate=86400',
    },
  })
}
