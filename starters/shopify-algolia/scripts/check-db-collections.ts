#!/usr/bin/env node

/**
 * Debug script to check how collections are stored in the DB
 */

import { getDb } from "../lib/db/index"
import { products } from "../lib/db/schema"
import { sql } from "drizzle-orm"

async function main() {
  console.log("🔍 Checking how collections are stored in the DB...\n")

  const db = getDb()

  // Get a sample product
  const sampleProducts = await db
    .select({ 
      handle: products.handle, 
      title: products.title,
      collections: products.collections 
    })
    .from(products)
    .limit(5)

  console.log("📦 Sample products:")
  for (const product of sampleProducts) {
    console.log(`\n  Product: ${product.title} (${product.handle})`)
    console.log(`  Collections:`, product.collections)
    console.log(`  Type:`, typeof product.collections)
    console.log(`  Is Array:`, Array.isArray(product.collections))
  }

  // Check products that should belong to "prismatic-evolutions"
  console.log("\n\n🔍 Searching for products with 'prismatic' in title...")
  const prismaticProducts = await db
    .select({
      handle: products.handle,
      title: products.title,
      collections: products.collections,
    })
    .from(products)
    .where(sql`${products.title} ILIKE '%prismatic%'`)
    .limit(5)

  if (prismaticProducts.length > 0) {
    console.log(`\n📦 Found ${prismaticProducts.length} products:`)
    for (const product of prismaticProducts) {
      console.log(`\n  Product: ${product.title} (${product.handle})`)
      console.log(`  Collections:`, JSON.stringify(product.collections, null, 2))
    }
  } else {
    console.log("  ❌ No products found with 'prismatic' in title")
  }

  // Try the JSONB query that's failing
  console.log("\n\n🧪 Testing JSONB query for 'prismatic-evolutions' collection...")
  const jsonbQueryResult = await db
    .select({
      handle: products.handle,
      title: products.title,
      collections: products.collections,
    })
    .from(products)
    .where(sql`${products.collections}::jsonb @> ${JSON.stringify(["prismatic-evolutions"])}::jsonb`)
    .limit(5)

  console.log(`\n  Result: Found ${jsonbQueryResult.length} products`)
  if (jsonbQueryResult.length > 0) {
    for (const product of jsonbQueryResult) {
      console.log(`    - ${product.title}`)
    }
  }

  console.log("\n✅ Done!\n")
}

main()

