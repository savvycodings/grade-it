import { navigationItems } from "utils/nav-items"
import { NextResponse } from "next/server"

// Cache for 6 minutes
export const revalidate = 360

export async function GET() {
  const data = await Promise.resolve({ items: navigationItems })
  
  // Add cache headers (6 minutes browser cache, 1 hour CDN)
  return NextResponse.json(data, {
    headers: {
      'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=360',
    },
  })
}
