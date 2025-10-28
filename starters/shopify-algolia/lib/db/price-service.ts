import { and, desc, eq, gte, like, or } from "drizzle-orm"
import { getDb, type NewProductPrice } from "./index"
import { productPrices, sets } from "./schema"
import { pokedataClient, type PokedataSetValue } from "lib/pokedata"
import { canUpdateData } from "lib/rate-limit"

export class PriceService {
  // In-memory cache to avoid repeated DB queries
  private cache = new Map<string, { data: PokedataSetValue[], timestamp: number }>()
  private readonly CACHE_TTL = 5 * 60 * 1000 // 5 minutes
  private readonly DATA_FRESHNESS_TTL = 24 * 60 * 60 * 1000 // 24 hours

  /**
   * Get historical price data for MASTERSET (complete sets)
   * Uses multi-layer caching: Memory -> Database -> API
   */
  async getProductValueHistory(
    setNames: string[],
    days: number = 7
  ): Promise<{ [setName: string]: PokedataSetValue[] }> {
    const results: { [setName: string]: PokedataSetValue[] } = {}
    const now = Date.now()

    // Check memory cache first
    for (const setName of setNames) {
      const cacheKey = `${setName}-${days}`
      const cached = this.cache.get(cacheKey)
      
      if (cached && (now - cached.timestamp) < this.CACHE_TTL) {
        results[setName] = cached.data
        continue
      }

      // Cache miss - fetch from database
      const dbData = await this.getFromDatabase(setName, days)
      
      if (dbData.length > 0) {
        // Check if data is fresh enough (less than 24 hours old)
        const latestRecord = await this.getLatestRecord(setName)
        const isFresh = latestRecord && (now - latestRecord.getTime()) < this.DATA_FRESHNESS_TTL
        
        if (isFresh) {
          // Data is fresh, use it and cache it
          results[setName] = dbData
          this.cache.set(cacheKey, { data: dbData, timestamp: now })
        } else {
          // Data is stale, update in background (non-blocking)
          this.updateSetPrice(setName).catch(error => 
            console.error(`❌ Background update failed for "${setName}":`, error)
          )
          // Use existing data while updating
          results[setName] = dbData
          this.cache.set(cacheKey, { data: dbData, timestamp: now })
        }
      } else {
        // No data in DB, fetch from API
        try {
          await this.updateSetPrice(setName)
          const freshData = await this.getFromDatabase(setName, days)
          results[setName] = freshData
          this.cache.set(cacheKey, { data: freshData, timestamp: now })
        } catch (error) {
          console.error(`❌ Error fetching data for "${setName}":`, error)
          results[setName] = []
        }
      }
    }

    return results
  }

  /**
   * Get data from database only
   */
  private async getFromDatabase(setName: string, days: number): Promise<PokedataSetValue[]> {
    const db = getDb()
    const displayCutoffDate = new Date()
    displayCutoffDate.setDate(displayCutoffDate.getDate() - days)

    const historicalData = await db
      .select()
      .from(productPrices)
      .where(
        and(
          eq(productPrices.productName, setName),
          eq(productPrices.assetType, "MASTERSET"),
          gte(productPrices.recordedAt, displayCutoffDate)
        )
      )
      .orderBy(desc(productPrices.recordedAt))

    return this.transformToPokedataFormat(historicalData, days)
  }

  /**
   * Get the latest record timestamp for a set
   */
  private async getLatestRecord(setName: string): Promise<Date | null> {
    const db = getDb()
    const latest = await db
      .select({ recordedAt: productPrices.recordedAt })
      .from(productPrices)
      .where(
        and(
          eq(productPrices.productName, setName),
          eq(productPrices.assetType, "MASTERSET")
        )
      )
      .orderBy(desc(productPrices.recordedAt))
      .limit(1)

    return latest[0]?.recordedAt || null
  }

  /**
   * Transform database records to PokedataSetValue format
   */
  private transformToPokedataFormat(records: any[], _days: number): PokedataSetValue[] {
    const realData = records.map((record) => ({
      date: record.recordedAt.toISOString().split("T")[0],
      value: parseFloat(record.price),
      currency: record.currency,
    })).reverse() // Reverse to get chronological order

    // console.log(`📊 Returning ${realData.length} days of real data (no simulated padding)`)
    
    return realData
  }

  /**
   * Update price for a single set (used when data is stale)
   */
  private async updateSetPrice(setName: string): Promise<void> {
    const db = getDb()
    const recordedAt = new Date()

    // console.log(`📦 Updating MASTERSET price for "${setName}"`)

    // Find the set in database or fetch from API
    const dbSets = await db
      .select()
      .from(sets)
      .where(
        or(
          eq(sets.name, setName),
          like(sets.name, `%${setName}%`)
        )
      )
      .limit(5)

    let matchingSet = dbSets.find(set => {
      if (setName.toLowerCase() === "mega evolution") {
        return set.name.toLowerCase() === "mega evolution" && set.language === "ENGLISH"
      }
      return set.language === "ENGLISH"
    })

    if (!matchingSet) {
      const allSets = await pokedataClient.getAllSets("ENGLISH")
      const apiSet = allSets.find(set => {
        const setLower = set.name.toLowerCase()
        const searchLower = setName.toLowerCase()
        
        if (setLower === searchLower) return true
        if (searchLower === "mega evolution") {
          return setLower === "mega evolution"
        }
        return setLower.includes(searchLower) || searchLower.includes(setLower)
      })

      if (!apiSet) {
        throw new Error(`Set "${setName}" not found`)
      }

      matchingSet = {
        id: 0,
        pokedataId: apiSet.id,
        name: apiSet.name,
        code: apiSet.code,
        language: apiSet.language,
        releaseDate: new Date(apiSet.release_date),
        createdAt: new Date(),
        updatedAt: new Date(),
      }
    }

    // Get fresh pricing
    const pricing = await pokedataClient.getCardPricing(matchingSet.pokedataId.toString(), "MASTERSET")

    // Store prices from all marketplaces
    const pricesToInsert: NewProductPrice[] = []
    for (const [marketplace, priceData] of Object.entries(pricing.pricing)) {
      if (priceData && priceData.value > 0) {
        pricesToInsert.push({
          productName: setName,
          productId: matchingSet.pokedataId.toString(),
          assetType: "MASTERSET",
          price: priceData.value.toString(),
          marketplace,
          currency: priceData.currency.toLowerCase(),
          recordedAt,
        })
      }
    }

    if (pricesToInsert.length > 0) {
      await db.insert(productPrices).values(pricesToInsert)
      // console.log(`✅ Updated ${pricesToInsert.length} MASTERSET prices for "${setName}"`)
    }
  }

  /**
   * Fetch current prices and store them in the database
   * Used by the cron job to build historical data
   */
  async recordCurrentPrices(setNames: string[]): Promise<void> {
    const db = getDb()
    const recordedAt = new Date()

    // console.log(`📝 Recording current MASTERSET prices for ${setNames.length} sets`)

    // 24-hour protection: Only allow price updates once per day per set
    const updateKey = `price-update:${setNames.sort().join(',')}`
    const { canUpdate, nextUpdate } = canUpdateData(updateKey, 24 * 60 * 60 * 1000)
    
    if (!canUpdate) {
      const hoursUntilNext = Math.ceil((nextUpdate - Date.now()) / (1000 * 60 * 60))
      // console.log(`⏰ Price update skipped - next update allowed in ${hoursUntilNext} hours`)
      return
    }

    try {
      for (const setName of setNames) {
        try {
          console.log(`\n📦 Fetching MASTERSET price for "${setName}"`)

          // First, try to find the set in our database (cheaper, no API call)
          const dbSets = await db
            .select()
            .from(sets)
            .where(
              or(
                eq(sets.name, setName),
                like(sets.name, `%${setName}%`)
              )
            )
            .limit(5)

          // For "Mega Evolution", prioritize exact match to avoid "Mega Evolution Promos"
          let matchingSet = dbSets.find(set => {
            if (setName.toLowerCase() === "mega evolution") {
              return set.name.toLowerCase() === "mega evolution" && set.language === "ENGLISH"
            }
            return set.language === "ENGLISH"
          })

          // If not in DB, fetch from API
          if (!matchingSet) {
            console.log(`⚠️ Set not in database, fetching from API...`)
            const allSets = await pokedataClient.getAllSets("ENGLISH")
            const apiSet = allSets.find(set => {
              const setLower = set.name.toLowerCase()
              const searchLower = setName.toLowerCase()
              
              // Exact match (preferred)
              if (setLower === searchLower) return true
              
              // For "Mega Evolution", prioritize exact match over partial matches
              if (searchLower === "mega evolution") {
                return setLower === "mega evolution"
              }
              
              // Contains match for other sets
              return setLower.includes(searchLower) || searchLower.includes(setLower)
            })

            if (!apiSet) {
              console.log(`❌ Set "${setName}" not found`)
              continue
            }

            matchingSet = {
              id: 0,
              pokedataId: apiSet.id,
              name: apiSet.name,
              code: apiSet.code,
              language: apiSet.language,
              releaseDate: new Date(apiSet.release_date),
              createdAt: new Date(),
              updatedAt: new Date(),
            }
          }

          console.log(`✅ Found set: "${matchingSet.name}" (Pokedata ID: ${matchingSet.pokedataId})`)

          // Get pricing for the complete set using set ID
          const pricing = await pokedataClient.getCardPricing(matchingSet.pokedataId.toString(), "MASTERSET")

          // Store prices from all marketplaces
          const pricesToInsert: NewProductPrice[] = []

          console.log(`🔍 Processing pricing data for "${setName}":`, pricing.pricing)

          for (const [marketplace, priceData] of Object.entries(pricing.pricing)) {
            console.log(`🔍 Marketplace: ${marketplace}, PriceData:`, priceData)
            if (priceData && priceData.value > 0) {
              const priceRecord = {
                productName: setName,
                productId: matchingSet.pokedataId.toString(),
                assetType: "MASTERSET",
                price: priceData.value.toString(),
                marketplace,
                currency: priceData.currency.toLowerCase(),
                recordedAt,
              }
              pricesToInsert.push(priceRecord)
              console.log(`✅ Added price record for "${setName}":`, priceRecord)
            } else {
              console.log(`⚠️ Skipping ${marketplace} for "${setName}" - value: ${priceData?.value}`)
            }
          }

          console.log(`📊 Total prices to insert for "${setName}": ${pricesToInsert.length}`)

          if (pricesToInsert.length > 0) {
            try {
              await db.insert(productPrices).values(pricesToInsert)
              console.log(`✅ Recorded ${pricesToInsert.length} MASTERSET prices for "${setName}"`)
              console.log(`📝 Inserted prices:`, pricesToInsert.map(p => `${p.marketplace}: $${p.price}`))
            } catch (error) {
              console.error(`❌ Database insertion error for "${setName}":`, error)
            }
          } else {
            console.log(`⚠️ No non-zero prices found for "${setName}"`)
          }

          // Rate limiting
          await new Promise((resolve) => setTimeout(resolve, 200))
        } catch (error) {
          console.error(`❌ Error recording MASTERSET price for "${setName}":`, error)
        }
      }
    } catch (error) {
      console.error(`❌ Error in recordCurrentPrices:`, error)
    }

    console.log(`✅ Finished recording MASTERSET prices`)
  }
}

export const priceService = new PriceService()

