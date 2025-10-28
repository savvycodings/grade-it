#!/usr/bin/env node

/**
 * Test script to directly query Shopify Storefront API
 * This helps debug why we're getting 0 products
 */

import { storefrontClient } from "../lib/shopify/client"

async function main() {
  console.log("🧪 Testing Shopify Storefront API...\n")

  // Test 1: Get all products
  console.log("📦 Test 1: Fetching all products...")
  try {
    const products = await storefrontClient.getAllProducts()
    console.log(`   ✅ Success! Found ${products?.length || 0} products`)
    
    if (products && products.length > 0) {
      console.log("\n   First 3 products:")
      products.slice(0, 3).forEach((p, i) => {
        console.log(`   ${i + 1}. ${p.title} (${p.handle})`)
        console.log(`      - ID: ${p.id}`)
        console.log(`      - Available: ${p.variants.some(v => v.availableForSale)}`)
        console.log(`      - Variants: ${p.variants.length}`)
      })
    } else {
      console.log("\n   ⚠️  No products found!")
      console.log("\n   Possible reasons:")
      console.log("   1. Your Shopify store has no products")
      console.log("   2. Products exist but aren't published to the 'Headless' sales channel")
      console.log("   3. Products are in draft status")
      console.log("\n   📝 How to fix:")
      console.log("   1. Go to Shopify Admin: https://x8h31x-cy.myshopify.com/admin/products")
      console.log("   2. Create or edit a product")
      console.log("   3. In 'Product availability', check 'Headless' or 'Storefront API'")
      console.log("   4. Save and re-run this script")
    }
  } catch (error) {
    console.log(`   ❌ Error: ${error instanceof Error ? error.message : String(error)}`)
    console.log(`   Stack: ${error instanceof Error ? error.stack : 'N/A'}`)
  }

  console.log("\n" + "=".repeat(60) + "\n")

  // Test 2: Get all collections
  console.log("📁 Test 2: Fetching all collections...")
  try {
    const collections = await storefrontClient.getAllCollections()
    console.log(`   ✅ Success! Found ${collections?.length || 0} collections`)
    
    if (collections && collections.length > 0) {
      console.log("\n   Collections:")
      collections.forEach((c, i) => {
        console.log(`   ${i + 1}. ${c.title} (${c.handle})`)
        console.log(`      - ID: ${c.id}`)
      })
    } else {
      console.log("\n   ⚠️  No collections found!")
    }
  } catch (error) {
    console.log(`   ❌ Error: ${error instanceof Error ? error.message : String(error)}`)
  }

  console.log("\n" + "=".repeat(60) + "\n")

  // Test 3: Check environment variables
  console.log("🔑 Test 3: Checking environment variables...")
  console.log(`   - SHOPIFY_STORE_DOMAIN: ${process.env.SHOPIFY_STORE_DOMAIN || '❌ NOT SET'}`)
  console.log(`   - SHOPIFY_STOREFRONT_ACCESS_TOKEN: ${process.env.SHOPIFY_STOREFRONT_ACCESS_TOKEN ? '✅ SET (length: ' + process.env.SHOPIFY_STOREFRONT_ACCESS_TOKEN.length + ')' : '❌ NOT SET'}`)
  console.log(`   - SHOPIFY_ADMIN_ACCESS_TOKEN: ${process.env.SHOPIFY_ADMIN_ACCESS_TOKEN ? '✅ SET (length: ' + process.env.SHOPIFY_ADMIN_ACCESS_TOKEN.length + ')' : '❌ NOT SET (optional)'}`)

  console.log("\n✨ Test complete!\n")
}

main().catch((error) => {
  console.error("Fatal error:", error)
  process.exit(1)
})

