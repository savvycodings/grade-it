import { decimal, index, integer, jsonb, pgTable, real, serial, text, timestamp, varchar } from "drizzle-orm/pg-core"
import { sql } from "drizzle-orm"

export const sets = pgTable("sets", {
  id: serial("id").primaryKey(),
  pokedataId: integer("pokedata_id").notNull().unique(),
  name: text("name").notNull(),
  code: varchar("code", { length: 20 }),
  language: varchar("language", { length: 20 }).notNull(),
  releaseDate: timestamp("release_date").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
}, (table) => ({
  nameIdx: index("set_name_idx").on(table.name),
  languageIdx: index("set_language_idx").on(table.language),
  releaseDateIdx: index("set_release_date_idx").on(table.releaseDate),
}))

export const productPrices = pgTable("product_prices", {
  id: serial("id").primaryKey(),
  productName: text("product_name").notNull(),
  productId: text("product_id").notNull(),
  assetType: varchar("asset_type", { length: 20 }).notNull(), // "CARD" | "PRODUCT" | "MASTERSET"
  price: decimal("price", { precision: 10, scale: 2 }).notNull(),
  marketplace: varchar("marketplace", { length: 50 }).notNull(), // "TCGPlayer" | "eBay Raw" | "CardMarket"
  currency: varchar("currency", { length: 3 }).notNull().default("usd"),
  recordedAt: timestamp("recorded_at").notNull().defaultNow(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
}, (table) => ({
  productIdIdx: index("product_id_idx").on(table.productId),
  productNameIdx: index("product_name_idx").on(table.productName),
  recordedAtIdx: index("recorded_at_idx").on(table.recordedAt),
}))

// Products from Shopify - replaces Algolia
export const products = pgTable("products", {
  id: serial("id").primaryKey(),
  shopifyId: text("shopify_id").notNull().unique(),
  handle: text("handle").notNull().unique(),
  title: text("title").notNull(),
  description: text("description"),
  descriptionHtml: text("description_html"),
  vendor: text("vendor"),
  productType: text("product_type"),
  tags: text("tags").array(),
  availableForSale: integer("available_for_sale").notNull().default(1), // 1 = true, 0 = false
  minPrice: decimal("min_price", { precision: 10, scale: 2 }),
  maxPrice: decimal("max_price", { precision: 10, scale: 2 }),
  currencyCode: varchar("currency_code", { length: 3 }).default("USD"),
  featuredImage: jsonb("featured_image"), // { url, altText, width, height }
  images: jsonb("images"), // array of images
  variants: jsonb("variants"), // array of variants
  seo: jsonb("seo"), // { title, description }
  avgRating: real("avg_rating"),
  totalReviews: integer("total_reviews").default(0),
  reviewsSummary: text("reviews_summary"),
  collections: jsonb("collections"), // array of collection handles
  hierarchicalCategories: jsonb("hierarchical_categories"), // { lvl0, lvl1, lvl2 }
  updatedAtTimestamp: timestamp("updated_at_timestamp").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
  // Full-text search column (tsvector) for pg_search BM25
  searchVector: text("search_vector"),
}, (table) => ({
  handleIdx: index("product_handle_idx").on(table.handle),
  shopifyIdIdx: index("product_shopify_id_idx").on(table.shopifyId),
  vendorIdx: index("product_vendor_idx").on(table.vendor),
  productTypeIdx: index("product_product_type_idx").on(table.productType),
  availableIdx: index("product_available_idx").on(table.availableForSale),
  updatedAtIdx: index("product_updated_at_idx").on(table.updatedAtTimestamp),
  // GIN index for full-text search using pg_search
  searchVectorIdx: index("product_search_vector_idx").using("gin", sql`to_tsvector('english', COALESCE(${table.title}, '') || ' ' || COALESCE(${table.description}, '') || ' ' || COALESCE(${table.vendor}, ''))`),
}))

// Collections from Shopify - replaces Algolia categories
export const collections = pgTable("collections", {
  id: serial("id").primaryKey(),
  shopifyId: text("shopify_id").notNull().unique(),
  handle: text("handle").notNull().unique(),
  title: text("title").notNull(),
  description: text("description"),
  descriptionHtml: text("description_html"),
  image: jsonb("image"), // { url, altText, width, height }
  seo: jsonb("seo"), // { title, description }
  productsCount: integer("products_count").default(0),
  updatedAtTimestamp: timestamp("updated_at_timestamp").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
  // Full-text search column
  searchVector: text("search_vector"),
}, (table) => ({
  handleIdx: index("collection_handle_idx").on(table.handle),
  shopifyIdIdx: index("collection_shopify_id_idx").on(table.shopifyId),
  updatedAtIdx: index("collection_updated_at_idx").on(table.updatedAtTimestamp),
  // GIN index for full-text search
  searchVectorIdx: index("collection_search_vector_idx").using("gin", sql`to_tsvector('english', COALESCE(${table.title}, '') || ' ' || COALESCE(${table.description}, ''))`),
}))

// Reviews - replaces Algolia reviews index
export const reviews = pgTable("reviews", {
  id: serial("id").primaryKey(),
  productHandle: text("product_handle").notNull(),
  productId: text("product_id").notNull(),
  rating: integer("rating").notNull(),
  title: text("title"),
  body: text("body"),
  reviewer: jsonb("reviewer"), // { name, email, verified_buyer }
  verified: integer("verified").notNull().default(0), // 1 = true, 0 = false
  published: integer("published").notNull().default(1), // 1 = true, 0 = false
  hidden: integer("hidden").notNull().default(0), // 1 = true, 0 = false
  featured: integer("featured").notNull().default(0), // 1 = true, 0 = false
  createdAtString: text("created_at_string").notNull(), // ISO date string
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
}, (table) => ({
  productHandleIdx: index("review_product_handle_idx").on(table.productHandle),
  productIdIdx: index("review_product_id_idx").on(table.productId),
  ratingIdx: index("review_rating_idx").on(table.rating),
  publishedIdx: index("review_published_idx").on(table.published),
}))

export type PokemonSet = typeof sets.$inferSelect
export type NewPokemonSet = typeof sets.$inferInsert
export type ProductPrice = typeof productPrices.$inferSelect
export type NewProductPrice = typeof productPrices.$inferInsert
export type Product = typeof products.$inferSelect
export type NewProduct = typeof products.$inferInsert
export type Collection = typeof collections.$inferSelect
export type NewCollection = typeof collections.$inferInsert
export type Review = typeof reviews.$inferSelect
export type NewReview = typeof reviews.$inferInsert

