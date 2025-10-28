#!/usr/bin/env node

/**
 * Incremental sync script - only syncs products/collections that have changed
 * Use this for cron jobs and webhooks to avoid re-fetching everything
 */

import { syncProductsFromShopify, syncCollectionsFromShopify, syncSetsFromPokedata } from "../lib/db/shopify-sync"

async function main() {
  console.log("🔄 Starting incremental Shopify sync...")
  console.log("")

  try {
    // Incremental sync (only updates data that changed)
    const [productCount, collectionCount, setCount] = await Promise.all([
      syncProductsFromShopify(false), // fullSync = false (incremental)
      syncCollectionsFromShopify(false), // fullSync = false (incremental)
      syncSetsFromPokedata(false), // fullSync = false (incremental, only new sets)
    ])

    console.log("")
    console.log("✨ Incremental sync complete!")
    console.log(`   Products synced: ${productCount}`)
    console.log(`   Collections synced: ${collectionCount}`)
    console.log(`   Pokemon sets synced: ${setCount}`)
    console.log("")
  } catch (error) {
    console.error("❌ Fatal error:", error)
    process.exit(1)
  }
}

main()

