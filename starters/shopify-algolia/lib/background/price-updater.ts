/**
 * Background price updater
 * Runs periodically to keep price data fresh without blocking user requests
 */

import { priceService } from "../db/price-service"

const POPULAR_SETS = [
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

let isUpdating = false
let lastUpdate = 0
const UPDATE_INTERVAL = 6 * 60 * 60 * 1000 // 6 hours

/**
 * Update prices in the background
 * Only runs if not already updating and enough time has passed
 */
export async function updatePricesInBackground(): Promise<void> {
  const now = Date.now()
  
  // Prevent concurrent updates
  if (isUpdating) {
    console.log("⏳ Price update already in progress, skipping...")
    return
  }
  
  // Check if enough time has passed since last update
  if (now - lastUpdate < UPDATE_INTERVAL) {
    const hoursUntilNext = Math.ceil((UPDATE_INTERVAL - (now - lastUpdate)) / (1000 * 60 * 60))
    console.log(`⏰ Next price update in ${hoursUntilNext} hours`)
    return
  }
  
  isUpdating = true
  lastUpdate = now
  
  try {
    console.log("🔄 Starting background price update...")
    await priceService.recordCurrentPrices(POPULAR_SETS)
    console.log("✅ Background price update completed")
  } catch (error) {
    console.error("❌ Background price update failed:", error)
  } finally {
    isUpdating = false
  }
}

/**
 * Initialize the background updater
 * Call this when the application starts
 */
export function initializePriceUpdater(): void {
  // Run immediately on startup
  updatePricesInBackground()
  
  // Then run every 6 hours
  setInterval(updatePricesInBackground, UPDATE_INTERVAL)
  
  console.log("🚀 Price updater initialized - will update every 6 hours")
}
