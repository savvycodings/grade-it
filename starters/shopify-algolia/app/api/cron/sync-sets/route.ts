import { NextRequest } from "next/server"
import { getDb, type NewPokemonSet } from "lib/db"
import { sets } from "lib/db/schema"
import { pokedataClient } from "lib/pokedata"
import { env } from "env.mjs"
import { eq } from "drizzle-orm"

/**
 * Vercel Cron Job endpoint to sync all Pokemon sets to database
 * 
 * Cost: 5 credits (one-time or weekly refresh)
 * 
 * Setup in vercel.json:
 * {
 *   "crons": [{
 *     "path": "/api/cron/sync-sets",
 *     "schedule": "0 0 * * 0"  // Weekly on Sunday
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

    console.log("🕐 Cron job started: Syncing all Pokemon sets")

    const db = getDb()

    // Fetch all sets from Pokedata API
    console.log("📋 Fetching all sets from Pokedata...")
    const allSets = await pokedataClient.getAllSets() // Both English and Japanese
    console.log(`✅ Fetched ${allSets.length} sets from Pokedata API`)

    let insertedCount = 0
    let updatedCount = 0
    let skippedCount = 0

    for (const set of allSets) {
      try {
        // Check if set already exists
        const existingSet = await db
          .select()
          .from(sets)
          .where(eq(sets.pokedataId, set.id))
          .limit(1)

        const setData: NewPokemonSet = {
          pokedataId: set.id,
          name: set.name,
          code: set.code,
          language: set.language,
          releaseDate: new Date(set.release_date),
        }

        if (existingSet.length === 0) {
          // Insert new set
          await db.insert(sets).values(setData)
          insertedCount++
          
          if (insertedCount % 50 === 0) {
            console.log(`📊 Progress: ${insertedCount} sets inserted...`)
          }
        } else {
          // Update existing set
          await db
            .update(sets)
            .set({
              ...setData,
              updatedAt: new Date(),
            })
            .where(eq(sets.pokedataId, set.id))
          updatedCount++
        }
      } catch (error) {
        console.error(`❌ Error syncing set ${set.name}:`, error)
        skippedCount++
      }
    }

    console.log(`✅ Cron job completed successfully`)
    console.log(`📊 Summary: ${insertedCount} inserted, ${updatedCount} updated, ${skippedCount} skipped`)

    return Response.json({
      success: true,
      message: "Sets synced successfully",
      stats: {
        total: allSets.length,
        inserted: insertedCount,
        updated: updatedCount,
        skipped: skippedCount,
      },
      timestamp: new Date().toISOString(),
    })
  } catch (error) {
    console.error("❌ Cron job error:", error)
    return Response.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Failed to sync sets",
      },
      { status: 500 }
    )
  }
}

