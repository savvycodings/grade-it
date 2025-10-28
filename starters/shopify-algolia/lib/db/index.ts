import { drizzle } from "drizzle-orm/neon-serverless"
import { neonConfig, Pool } from "@neondatabase/serverless"
import * as schema from "./schema"

// Configure WebSocket for Node.js scripts
if (typeof process !== 'undefined' && process.versions?.node && !process.env.NEXT_RUNTIME) {
  try {
    // Use require for CommonJS compatibility in scripts
    const ws = eval('require')('ws')
    neonConfig.webSocketConstructor = ws
  } catch (e) {
    console.log('WebSocket not available, using fetch mode')
  }
}

neonConfig.fetchConnectionCache = true

let pool: Pool | undefined
let db: ReturnType<typeof drizzle> | undefined

export function getDb() {
  if (!process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL environment variable is not set")
  }

  if (!pool) {
    pool = new Pool({ connectionString: process.env.DATABASE_URL })
  }

  if (!db) {
    db = drizzle(pool, { schema })
  }

  return db
}

export { schema }
export type { ProductPrice, NewProductPrice, PokemonSet, NewPokemonSet, Product, NewProduct, Collection, NewCollection, Review, NewReview } from "./schema"

