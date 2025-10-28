CREATE TABLE "product_prices" (
	"id" serial PRIMARY KEY NOT NULL,
	"product_name" text NOT NULL,
	"product_id" text NOT NULL,
	"asset_type" varchar(20) NOT NULL,
	"price" numeric(10, 2) NOT NULL,
	"marketplace" varchar(50) NOT NULL,
	"currency" varchar(3) DEFAULT 'usd' NOT NULL,
	"recorded_at" timestamp DEFAULT now() NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE INDEX "product_id_idx" ON "product_prices" USING btree ("product_id");--> statement-breakpoint
CREATE INDEX "product_name_idx" ON "product_prices" USING btree ("product_name");--> statement-breakpoint
CREATE INDEX "recorded_at_idx" ON "product_prices" USING btree ("recorded_at");