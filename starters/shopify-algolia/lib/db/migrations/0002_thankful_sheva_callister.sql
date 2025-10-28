CREATE TABLE "collections" (
	"id" serial PRIMARY KEY NOT NULL,
	"shopify_id" text NOT NULL,
	"handle" text NOT NULL,
	"title" text NOT NULL,
	"description" text,
	"description_html" text,
	"image" jsonb,
	"seo" jsonb,
	"products_count" integer DEFAULT 0,
	"updated_at_timestamp" timestamp NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	"search_vector" text,
	CONSTRAINT "collections_shopify_id_unique" UNIQUE("shopify_id"),
	CONSTRAINT "collections_handle_unique" UNIQUE("handle")
);
--> statement-breakpoint
CREATE TABLE "products" (
	"id" serial PRIMARY KEY NOT NULL,
	"shopify_id" text NOT NULL,
	"handle" text NOT NULL,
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
	"search_vector" text,
	CONSTRAINT "products_shopify_id_unique" UNIQUE("shopify_id"),
	CONSTRAINT "products_handle_unique" UNIQUE("handle")
);
--> statement-breakpoint
CREATE TABLE "reviews" (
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
--> statement-breakpoint
CREATE INDEX "collection_handle_idx" ON "collections" USING btree ("handle");--> statement-breakpoint
CREATE INDEX "collection_shopify_id_idx" ON "collections" USING btree ("shopify_id");--> statement-breakpoint
CREATE INDEX "collection_updated_at_idx" ON "collections" USING btree ("updated_at_timestamp");--> statement-breakpoint
CREATE INDEX "collection_search_vector_idx" ON "collections" USING gin (to_tsvector('english', COALESCE("title", '') || ' ' || COALESCE("description", '')));--> statement-breakpoint
CREATE INDEX "product_handle_idx" ON "products" USING btree ("handle");--> statement-breakpoint
CREATE INDEX "product_shopify_id_idx" ON "products" USING btree ("shopify_id");--> statement-breakpoint
CREATE INDEX "product_vendor_idx" ON "products" USING btree ("vendor");--> statement-breakpoint
CREATE INDEX "product_product_type_idx" ON "products" USING btree ("product_type");--> statement-breakpoint
CREATE INDEX "product_available_idx" ON "products" USING btree ("available_for_sale");--> statement-breakpoint
CREATE INDEX "product_updated_at_idx" ON "products" USING btree ("updated_at_timestamp");--> statement-breakpoint
CREATE INDEX "product_search_vector_idx" ON "products" USING gin (to_tsvector('english', COALESCE("title", '') || ' ' || COALESCE("description", '') || ' ' || COALESCE("vendor", '')));--> statement-breakpoint
CREATE INDEX "review_product_handle_idx" ON "reviews" USING btree ("product_handle");--> statement-breakpoint
CREATE INDEX "review_product_id_idx" ON "reviews" USING btree ("product_id");--> statement-breakpoint
CREATE INDEX "review_rating_idx" ON "reviews" USING btree ("rating");--> statement-breakpoint
CREATE INDEX "review_published_idx" ON "reviews" USING btree ("published");