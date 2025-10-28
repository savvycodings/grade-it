CREATE TABLE "sets" (
	"id" serial PRIMARY KEY NOT NULL,
	"pokedata_id" integer NOT NULL,
	"name" text NOT NULL,
	"code" varchar(20),
	"language" varchar(20) NOT NULL,
	"release_date" timestamp NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "sets_pokedata_id_unique" UNIQUE("pokedata_id")
);
--> statement-breakpoint
CREATE INDEX "set_name_idx" ON "sets" USING btree ("name");--> statement-breakpoint
CREATE INDEX "set_language_idx" ON "sets" USING btree ("language");--> statement-breakpoint
CREATE INDEX "set_release_date_idx" ON "sets" USING btree ("release_date");