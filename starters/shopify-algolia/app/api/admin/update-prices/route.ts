import { NextRequest } from "next/server"
import { updatePricesInBackground } from "lib/background/price-updater"

/**
 * Admin endpoint to manually trigger price updates
 * POST /api/admin/update-prices
 */
export async function POST(request: NextRequest) {
  try {
    // In production, you'd want to add authentication here
    // const authHeader = request.headers.get('authorization')
    // if (!isValidAdminToken(authHeader)) {
    //   return Response.json({ error: 'Unauthorized' }, { status: 401 })
    // }

    console.log("🔄 Manual price update triggered")
    
    // Run update in background (non-blocking)
    updatePricesInBackground().catch(error => 
      console.error("❌ Manual price update failed:", error)
    )
    
    return Response.json({ 
      message: "Price update started in background",
      status: "success" 
    })
  } catch (error) {
    console.error("❌ Error triggering price update:", error)
    return Response.json(
      { error: "Failed to trigger price update" },
      { status: 500 }
    )
  }
}
