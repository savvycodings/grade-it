#!/usr/bin/env node

/**
 * Migration script: Algolia → Neon + pg_search
 * 
 * Steps:
 * 1. Run database migration to create new tables
 * 2. Sync all products from Shopify to Neon
 * 3. Sync all collections from Shopify to Neon
 * 4. Test search functionality
 */

import { execSync } from "child_process"
import { syncProductsFromShopify, syncCollectionsFromShopify, syncSetsFromPokedata } from "../lib/db/shopify-sync"

async function main() {
  console.log("🚀 Starting Algolia → Neon migration...")
  console.log("")

  // Step 1: Run database migrations
  console.log("📦 Step 1: Running database migrations...")
  try {
    execSync("pnpm db:push", { stdio: "inherit" })
    console.log("✅ Database migrations complete!")
  } catch (error) {
    console.error("❌ Error running migrations:", error)
    process.exit(1)
  }
  console.log("")

  // Step 2: Sync products (full sync for initial migration)
  console.log("📦 Step 2: Syncing products from Shopify...")
  try {
    const productCount = await syncProductsFromShopify(true) // fullSync = true
    console.log(`✅ Synced ${productCount} products!`)
  } catch (error) {
    console.error("❌ Error syncing products:", error)
    process.exit(1)
  }
  console.log("")

  // Step 3: Sync collections (full sync for initial migration)
  console.log("📦 Step 3: Syncing collections from Shopify...")
  try {
    const collectionCount = await syncCollectionsFromShopify(true) // fullSync = true
    console.log(`✅ Synced ${collectionCount} collections!`)
  } catch (error) {
    console.error("❌ Error syncing collections:", error)
    process.exit(1)
  }
  console.log("")

  // Skip Pokemon sets sync - already have 176 sets
  // console.log("🎴 Step 4: Syncing Pokemon sets from Pokedata...")
  // try {
  //   const setCount = await syncSetsFromPokedata(true) // fullSync = true
  //   console.log(`✅ Synced ${setCount} sets!`)
  // } catch (error) {
  //   console.error("❌ Error syncing sets:", error)
  //   process.exit(1)
  // }
  // console.log("")

  // Done!
  console.log("✨ Migration complete!")
  console.log("")
  console.log("Next steps:")
  console.log("1. Test your search functionality: pnpm dev")
  console.log("2. Set up a cron job to sync data periodically (recommended: every 1-6 hours)")
  console.log("3. Remove Algolia environment variables from .env (optional)")
  console.log("")
  console.log("To sync data manually in the future, run:")
  console.log("  pnpm sync:shopify")
  console.log("")
}

main().catch((error) => {
  console.error("Fatal error:", error)
  process.exit(1)
})

