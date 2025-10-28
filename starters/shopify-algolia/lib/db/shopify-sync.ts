/**
 * Sync Shopify and Pokedata data to Neon database
 * Replaces Algolia sync
 */

import { getScriptDb } from "./script-db"
import { collections, products, sets } from "./schema"
import type { NewCollection, NewPokemonSet, NewProduct } from "./schema"
import { eq } from "drizzle-orm"
import { storefrontClient } from "lib/shopify/client"
import type { PlatformCollection, PlatformProduct } from "lib/shopify/types"
import { pokedataClient } from "lib/pokedata"
import { getHierarchicalCategories } from "./category-hierarchy"

const db = getScriptDb()

/**
 * Sync all products from Shopify to Neon
 * @param fullSync - If true, syncs all products. If false, only syncs products updated since last sync.
 */
export async function syncProductsFromShopify(fullSync: boolean = false) {
  console.log(`🔄 Starting Shopify → Neon product sync (${fullSync ? "full" : "incremental"})...`)
  let totalSynced = 0
  let totalSkipped = 0

  try {
    console.log("📞 Calling Shopify API: storefrontClient.getAllProducts()...")
    
    // Fetch all products from Shopify
    const shopifyProducts = await storefrontClient.getAllProducts()
    
    console.log(`📦 Shopify API returned: ${shopifyProducts ? shopifyProducts.length : 0} products`)
    
    if (!shopifyProducts || shopifyProducts.length === 0) {
      console.log("⚠️ No products found in Shopify. Possible reasons:")
      console.log("   - Your Shopify store has no products")
      console.log("   - Shopify API credentials are incorrect")
      console.log("   - Shopify Storefront API permissions issue")
      console.log("\n🔍 Debug Info:")
      console.log(`   - SHOPIFY_STORE_DOMAIN: ${process.env.SHOPIFY_STORE_DOMAIN || 'NOT SET'}`)
      console.log(`   - SHOPIFY_STOREFRONT_ACCESS_TOKEN: ${process.env.SHOPIFY_STOREFRONT_ACCESS_TOKEN ? '***SET***' : 'NOT SET'}`)
      return 0
    }

    console.log(`✅ Found ${shopifyProducts.length} products in Shopify, starting sync...`)

    for (const shopifyProduct of shopifyProducts) {
      console.log(`  → Processing product: ${shopifyProduct.handle} (${shopifyProduct.title})`)
      
      // Check if we should skip this product (incremental sync only)
      if (!fullSync) {
        const existing = await db
          .select({ updatedAt: products.updatedAtTimestamp })
          .from(products)
          .where(eq(products.shopifyId, shopifyProduct.id))
          .limit(1)

        if (existing.length > 0) {
          const shopifyUpdatedAt = new Date(shopifyProduct.updatedAt).getTime()
          const dbUpdatedAt = existing[0].updatedAt.getTime()

          // Skip if Shopify version is not newer
          if (shopifyUpdatedAt <= dbUpdatedAt) {
            totalSkipped++
            console.log(`    ⏭️  Skipped (already up-to-date)`)
            continue
          }
        }
      }

      await upsertProduct(shopifyProduct)
      totalSynced++
      console.log(`    ✅ Synced successfully`)
      
      if (totalSynced % 10 === 0) {
        console.log(`\n📊 Progress: ${totalSynced} synced, ${totalSkipped} skipped\n`)
      }
    }

    console.log(`\n✨ Product sync complete! Synced: ${totalSynced}, Skipped: ${totalSkipped}`)
    return totalSynced
  } catch (error) {
    console.error("❌ Error syncing products:", error)
    console.error("Stack trace:", error instanceof Error ? error.stack : 'No stack trace available')
    throw error
  }
}

/**
 * Sync all collections from Shopify to Neon
 * @param fullSync - If true, syncs all collections. If false, only syncs collections updated since last sync.
 */
export async function syncCollectionsFromShopify(fullSync: boolean = false) {
  console.log(`🔄 Starting Shopify → Neon collection sync (${fullSync ? "full" : "incremental"})...`)

  try {
    console.log("📞 Calling Shopify API: storefrontClient.getAllCollections()...")
    
    const shopifyCollections = await storefrontClient.getAllCollections()
    let totalSynced = 0
    let totalSkipped = 0

    console.log(`📦 Shopify API returned: ${shopifyCollections ? shopifyCollections.length : 0} collections`)

    if (!shopifyCollections || shopifyCollections.length === 0) {
      console.log("⚠️ No collections found in Shopify")
      return 0
    }

    console.log(`✅ Found ${shopifyCollections.length} collections, starting sync...`)

    for (const shopifyCollection of shopifyCollections) {
      console.log(`  → Processing collection: ${shopifyCollection.handle} (${shopifyCollection.title})`)
      
      // Check if we should skip this collection (incremental sync only)
      if (!fullSync && shopifyCollection.updatedAt) {
        const existing = await db
          .select({ updatedAt: collections.updatedAtTimestamp })
          .from(collections)
          .where(eq(collections.shopifyId, shopifyCollection.id))
          .limit(1)

        if (existing.length > 0) {
          const shopifyUpdatedAt = new Date(shopifyCollection.updatedAt).getTime()
          const dbUpdatedAt = existing[0].updatedAt.getTime()

          // Skip if Shopify version is not newer
          if (shopifyUpdatedAt <= dbUpdatedAt) {
            totalSkipped++
            console.log(`    ⏭️  Skipped (already up-to-date)`)
            continue
          }
        }
      }

      await upsertCollection(shopifyCollection)
      totalSynced++
      console.log(`    ✅ Synced successfully`)
    }

    console.log(`\n✨ Collection sync complete! Synced: ${totalSynced}, Skipped: ${totalSkipped}`)
    return totalSynced
  } catch (error) {
    console.error("❌ Error syncing collections:", error)
    console.error("Stack trace:", error instanceof Error ? error.stack : 'No stack trace available')
    throw error
  }
}

/**
 * Upsert a single product
 */
export async function upsertProduct(shopifyProduct: PlatformProduct) {
  // Calculate min/max price from variants
  const prices = shopifyProduct.variants.map((v) => parseFloat(v.price.amount))
  const minPrice = Math.min(...prices)
  const maxPrice = Math.max(...prices)
  
  // Check if any variant is available
  const availableForSale = shopifyProduct.variants.some((v) => v.availableForSale)
  
  // Generate hierarchical categories from collections and tags
  const hierarchicalCategories = getHierarchicalCategories(
    shopifyProduct.collections || [],
    shopifyProduct.tags || [],
    undefined // productType not available in PlatformProduct
  )
  
  // Extract just the collection handles for easier querying
  const collectionHandles = (shopifyProduct.collections || []).map((c) => c.handle)
  
  const productData: NewProduct = {
    shopifyId: shopifyProduct.id,
    handle: shopifyProduct.handle,
    title: shopifyProduct.title,
    description: shopifyProduct.description || null,
    descriptionHtml: shopifyProduct.descriptionHtml || null,
    vendor: shopifyProduct.vendor || null,
    productType: null, // Not available in PlatformProduct
    tags: shopifyProduct.tags || [],
    availableForSale: availableForSale ? 1 : 0,
    minPrice: minPrice.toString(),
    maxPrice: maxPrice.toString(),
    currencyCode: shopifyProduct.variants[0]?.price.currencyCode || "USD",
    featuredImage: shopifyProduct.featuredImage as any,
    images: shopifyProduct.images as any,
    variants: shopifyProduct.variants as any,
    seo: shopifyProduct.seo as any,
    avgRating: (shopifyProduct as any).avgRating || null,
    totalReviews: (shopifyProduct as any).totalReviews || 0,
    reviewsSummary: (shopifyProduct as any).reviewsSummary || null,
    collections: collectionHandles as any, // Store as array of handles, not objects
    hierarchicalCategories: hierarchicalCategories as any,
    updatedAtTimestamp: new Date(shopifyProduct.updatedAt),
    updatedAt: new Date(),
  }

  // Check if product exists
  const existing = await db
    .select()
    .from(products)
    .where(eq(products.shopifyId, shopifyProduct.id))
    .limit(1)

  if (existing.length > 0) {
    // Update
    await db
      .update(products)
      .set(productData)
      .where(eq(products.shopifyId, shopifyProduct.id))
  } else {
    // Insert
    await db.insert(products).values(productData)
  }
}

/**
 * Upsert a single collection
 */
export async function upsertCollection(shopifyCollection: PlatformCollection) {
  const collectionData: NewCollection = {
    shopifyId: shopifyCollection.id,
    handle: shopifyCollection.handle,
    title: shopifyCollection.title,
    description: shopifyCollection.description || null,
    descriptionHtml: shopifyCollection.descriptionHtml || null,
    image: shopifyCollection.image as any,
    seo: shopifyCollection.seo as any,
    productsCount: 0, // Not available in PlatformCollection
    updatedAtTimestamp: new Date(shopifyCollection.updatedAt || Date.now()),
    updatedAt: new Date(),
  }

  // Check if collection exists
  const existing = await db
    .select()
    .from(collections)
    .where(eq(collections.shopifyId, shopifyCollection.id))
    .limit(1)

  if (existing.length > 0) {
    // Update
    await db
      .update(collections)
      .set(collectionData)
      .where(eq(collections.shopifyId, shopifyCollection.id))
  } else {
    // Insert
    await db.insert(collections).values(collectionData)
  }
}

/**
 * Sync a single product by handle (for webhooks)
 */
export async function syncProductByHandle(handle: string) {
  const shopifyProduct = await storefrontClient.getProductByHandle(handle)
  if (shopifyProduct) {
    await upsertProduct(shopifyProduct)
    console.log(`✅ Synced product: ${handle}`)
  }
}

/**
 * Delete a product by Shopify ID (for webhooks)
 */
export async function deleteProductByShopifyId(shopifyId: string) {
  await db.delete(products).where(eq(products.shopifyId, shopifyId))
  console.log(`🗑️ Deleted product: ${shopifyId}`)
}

/**
 * Sync all Pokemon sets from Pokedata API to Neon
 * @param fullSync - If true, syncs all sets. If false, only syncs new sets.
 */
export async function syncSetsFromPokedata(fullSync: boolean = false) {
  console.log(`🎴 Starting Pokedata → Neon sets sync (${fullSync ? "full" : "incremental"})...`)

  try {
    // Fetch all sets from Pokedata API for English language
    const pokedataSets = await pokedataClient.getAllSets("ENGLISH")
    let totalSynced = 0
    let totalSkipped = 0

    for (const pokedataSet of pokedataSets) {
      // Check if we should skip this set (incremental sync only)
      if (!fullSync) {
        const existing = await db
          .select({ id: sets.id })
          .from(sets)
          .where(eq(sets.pokedataId, pokedataSet.id))
          .limit(1)

        // Skip if already exists
        if (existing.length > 0) {
          totalSkipped++
          continue
        }
      }

      await upsertSet(pokedataSet)
      totalSynced++

      if (totalSynced % 10 === 0) {
        console.log(`✅ Synced ${totalSynced} sets so far... (skipped ${totalSkipped})`)
      }
    }

    console.log(`✨ Sets sync complete! Synced: ${totalSynced}, Skipped: ${totalSkipped}`)
    return totalSynced
  } catch (error) {
    console.error("❌ Error syncing sets:", error)
    throw error
  }
}

/**
 * Upsert a single Pokemon set
 */
async function upsertSet(pokedataSet: any) {
  const setData: NewPokemonSet = {
    pokedataId: pokedataSet.id,
    name: pokedataSet.name,
    code: pokedataSet.code || null,
    language: pokedataSet.language,
    releaseDate: new Date(pokedataSet.release_date),
    updatedAt: new Date(),
  }

  // Check if set exists
  const existing = await db
    .select()
    .from(sets)
    .where(eq(sets.pokedataId, pokedataSet.id))
    .limit(1)

  if (existing.length > 0) {
    // Update
    await db
      .update(sets)
      .set(setData)
      .where(eq(sets.pokedataId, pokedataSet.id))
  } else {
    // Insert
    await db.insert(sets).values(setData)
  }
}

