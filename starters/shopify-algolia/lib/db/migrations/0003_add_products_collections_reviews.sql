-- Enable pg_search extension for BM25 full-text search
-- CREATE EXTENSION IF NOT EXISTS pg_search;

-- Products table
CREATE TABLE IF NOT EXISTS "products" (
	"id" serial PRIMARY KEY NOT NULL,
	"shopify_id" text NOT NULL UNIQUE,
	"handle" text NOT NULL UNIQUE,
	"title" text NOT NULL,
	"description" text,
	"description_html" text,
	"vendor" text,
	"product_type" text,
	"tags" text[],
	"available_for_sale" integer DEFAULT 1 NOT NULL,
	"min_price" numeric(10, 2),
	"max_price" numeric(10, 2),
	"currency_code" varchar(3) DEFAULT 'USD',
	"featured_image" jsonb,
	"images" jsonb,
	"variants" jsonb,
	"seo" jsonb,
	"avg_rating" real,
	"total_reviews" integer DEFAULT 0,
	"reviews_summary" text,
	"collections" jsonb,
	"hierarchical_categories" jsonb,
	"updated_at_timestamp" timestamp NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	"search_vector" text
);

CREATE INDEX IF NOT EXISTS "product_handle_idx" ON "products" ("handle");
CREATE INDEX IF NOT EXISTS "product_shopify_id_idx" ON "products" ("shopify_id");
CREATE INDEX IF NOT EXISTS "product_vendor_idx" ON "products" ("vendor");
CREATE INDEX IF NOT EXISTS "product_product_type_idx" ON "products" ("product_type");
CREATE INDEX IF NOT EXISTS "product_available_idx" ON "products" ("available_for_sale");
CREATE INDEX IF NOT EXISTS "product_updated_at_idx" ON "products" ("updated_at_timestamp");
CREATE INDEX IF NOT EXISTS "product_search_vector_idx" ON "products" USING gin (to_tsvector('english', COALESCE(title, '') || ' ' || COALESCE(description, '') || ' ' || COALESCE(vendor, '')));

-- Collections table
CREATE TABLE IF NOT EXISTS "collections" (
	"id" serial PRIMARY KEY NOT NULL,
	"shopify_id" text NOT NULL UNIQUE,
	"handle" text NOT NULL UNIQUE,
	"title" text NOT NULL,
	"description" text,
	"description_html" text,
	"image" jsonb,
	"seo" jsonb,
	"products_count" integer DEFAULT 0,
	"updated_at_timestamp" timestamp NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	"search_vector" text
);

CREATE INDEX IF NOT EXISTS "collection_handle_idx" ON "collections" ("handle");
CREATE INDEX IF NOT EXISTS "collection_shopify_id_idx" ON "collections" ("shopify_id");
CREATE INDEX IF NOT EXISTS "collection_updated_at_idx" ON "collections" ("updated_at_timestamp");
CREATE INDEX IF NOT EXISTS "collection_search_vector_idx" ON "collections" USING gin (to_tsvector('english', COALESCE(title, '') || ' ' || COALESCE(description, '')));

-- Reviews table
CREATE TABLE IF NOT EXISTS "reviews" (
	"id" serial PRIMARY KEY NOT NULL,
	"product_handle" text NOT NULL,
	"product_id" text NOT NULL,
	"rating" integer NOT NULL,
	"title" text,
	"body" text,
	"reviewer" jsonb,
	"verified" integer DEFAULT 0 NOT NULL,
	"published" integer DEFAULT 1 NOT NULL,
	"hidden" integer DEFAULT 0 NOT NULL,
	"featured" integer DEFAULT 0 NOT NULL,
	"created_at_string" text NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);

CREATE INDEX IF NOT EXISTS "review_product_handle_idx" ON "reviews" ("product_handle");
CREATE INDEX IF NOT EXISTS "review_product_id_idx" ON "reviews" ("product_id");
CREATE INDEX IF NOT EXISTS "review_rating_idx" ON "reviews" ("rating");
CREATE INDEX IF NOT EXISTS "review_published_idx" ON "reviews" ("published");

