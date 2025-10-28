/**
 * Test script to search Pokedata API and see what's actually available
 * Run with: npx tsx scripts/test-pokedata-search.ts
 */

const POKEDATA_API_KEY = process.env.POKEDATA_API_KEY
const BASE_URL = "https://www.pokedata.io/v0"

if (!POKEDATA_API_KEY) {
  console.error("❌ POKEDATA_API_KEY not found in environment")
  process.exit(1)
}

async function searchPokedata(query: string, assetType: "CARD" | "PRODUCT" | "MASTERSET") {
  console.log(`\n🔍 Searching for: "${query}" as ${assetType}`)
  console.log(`━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`)
  
  const url = `${BASE_URL}/search?query=${encodeURIComponent(query)}&asset_type=${assetType}`
  
  try {
    const response = await fetch(url, {
      headers: {
        "Authorization": `Bearer ${POKEDATA_API_KEY}`
      }
    })

    if (!response.ok) {
      console.log(`❌ Response not OK: ${response.status} ${response.statusText}`)
      return
    }

    const results = await response.json() as any[]
    console.log(`✅ Found ${results.length} results`)
    
    if (results.length > 0) {
      console.log(`\n📋 First 5 results:`)
      results.slice(0, 5).forEach((result: any, index: number) => {
        console.log(`\n${index + 1}. ${result.name}`)
        console.log(`   ID: ${result.id}`)
        console.log(`   Set: ${result.set_name || 'N/A'}`)
        console.log(`   Release: ${result.release_date}`)
        if (result.num) console.log(`   Number: ${result.num}`)
      })
    }
  } catch (error) {
    console.error(`❌ Error:`, error)
  }
}

async function main() {
  console.log(`🚀 Testing Pokedata API Search\n`)
  
  // Test different searches
  await searchPokedata("Prismatic Evolutions", "CARD")
  await searchPokedata("Prismatic Evolutions", "PRODUCT")
  await searchPokedata("Prismatic Evolutions", "MASTERSET")
  
  await searchPokedata("Temporal Forces", "CARD")
  await searchPokedata("Temporal Forces", "PRODUCT")  
  await searchPokedata("Temporal Forces", "MASTERSET")
  
  await searchPokedata("Booster", "PRODUCT")
  await searchPokedata("Elite Trainer Box", "PRODUCT")
  
  console.log(`\n✅ Search tests complete!`)
}

main()

