import { NextRequest } from "next/server"
import { priceService } from "lib/db/price-service"
import { env } from "env.mjs"

/**
 * Vercel Cron Job endpoint to record daily product prices
 * 
 * Setup in vercel.json:
 * {
 *   "crons": [{
 *     "path": "/api/cron/record-prices",
 *     "schedule": "0 0 * * *"
 *   }]
 * }
 */
export async function GET(request: NextRequest) {
  try {
    // Verify cron secret to prevent unauthorized access
    const authHeader = request.headers.get("authorization")
    const cronSecret = env.CRON_SECRET

    if (cronSecret && authHeader !== `Bearer ${cronSecret}`) {
      console.log("❌ Unauthorized cron request")
      return Response.json({ error: "Unauthorized" }, { status: 401 })
    }

    console.log("🕐 Cron job started: Recording daily MASTERSET prices")

  // MASTERSETs to track (complete set values)
  // Much cheaper: 2 credits per set vs 100+ credits for individual card pricing
  const sets = [
    "Prismatic Evolutions",
    "Temporal Forces",
    "Mega Evolution",
    "Black Bolt",
    "White Flare",
    "Destined Rivals",
    "Journey Together",
    "Surging Sparks",
    "Stellar Crown",
  ]

    await priceService.recordCurrentPrices(sets)

    console.log("✅ Cron job completed successfully")

    return Response.json({
      success: true,
      message: "MASTERSET prices recorded successfully",
      sets,
      timestamp: new Date().toISOString(),
    })
  } catch (error) {
    console.error("❌ Cron job error:", error)
    return Response.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Failed to record prices",
      },
      { status: 500 }
    )
  }
}

