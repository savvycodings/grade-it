import { drizzle } from "drizzle-orm/postgres-js"
import postgres from "postgres"
import * as schema from "./schema"

let sql: postgres.Sql | undefined
let db: ReturnType<typeof drizzle> | undefined

export function getScriptDb() {
  if (!process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL environment variable is not set")
  }

  if (!sql) {
    // Use regular postgres-js for scripts (more reliable than serverless)
    sql = postgres(process.env.DATABASE_URL, {
      ssl: 'require',
      max: 1, // Single connection for scripts
    })
  }

  if (!db) {
    db = drizzle(sql, { schema })
  }

  return db
}

export { schema }
export type { ProductPrice, NewProductPrice, PokemonSet, NewPokemonSet, Product, NewProduct, Collection, NewCollection, Review, NewReview } from "./schema"
