import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_festivals_palette" AS ENUM('diwali', 'eid', 'holi', 'christmas', 'custom');
  CREATE TYPE "public"."enum_festivals_effect" AS ENUM('none', 'sparks', 'stars', 'powder', 'snow');
  CREATE TABLE "festivals" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar NOT NULL,
  	"word" varchar,
  	"enabled" boolean DEFAULT false,
  	"start_date" timestamp(3) with time zone NOT NULL,
  	"end_date" timestamp(3) with time zone NOT NULL,
  	"palette" "enum_festivals_palette" DEFAULT 'diwali' NOT NULL,
  	"base" varchar,
  	"glow_a" varchar,
  	"glow_b" varchar,
  	"accent" varchar,
  	"effect" "enum_festivals_effect" DEFAULT 'none' NOT NULL,
  	"announcement" varchar,
  	"banner_phone_id" integer,
  	"banner_desktop_id" integer,
  	"banner_alt" varchar,
  	"banner_link" varchar,
  	"featured_id" integer,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "homepage_hero_slides" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"product_id" integer,
  	"word" varchar,
  	"cutout_id" integer,
  	"base" varchar,
  	"glow_a" varchar,
  	"glow_b" varchar
  );
  
  CREATE TABLE "_homepage_v_version_hero_slides" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"product_id" integer,
  	"word" varchar,
  	"cutout_id" integer,
  	"base" varchar,
  	"glow_a" varchar,
  	"glow_b" varchar,
  	"_uuid" varchar
  );
  
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "festivals_id" integer;
  ALTER TABLE "festivals" ADD CONSTRAINT "festivals_banner_phone_id_media_id_fk" FOREIGN KEY ("banner_phone_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "festivals" ADD CONSTRAINT "festivals_banner_desktop_id_media_id_fk" FOREIGN KEY ("banner_desktop_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "festivals" ADD CONSTRAINT "festivals_featured_id_curated_id_fk" FOREIGN KEY ("featured_id") REFERENCES "public"."curated"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "homepage_hero_slides" ADD CONSTRAINT "homepage_hero_slides_product_id_products_id_fk" FOREIGN KEY ("product_id") REFERENCES "public"."products"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "homepage_hero_slides" ADD CONSTRAINT "homepage_hero_slides_cutout_id_media_id_fk" FOREIGN KEY ("cutout_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "homepage_hero_slides" ADD CONSTRAINT "homepage_hero_slides_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."homepage"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_homepage_v_version_hero_slides" ADD CONSTRAINT "_homepage_v_version_hero_slides_product_id_products_id_fk" FOREIGN KEY ("product_id") REFERENCES "public"."products"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_homepage_v_version_hero_slides" ADD CONSTRAINT "_homepage_v_version_hero_slides_cutout_id_media_id_fk" FOREIGN KEY ("cutout_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_homepage_v_version_hero_slides" ADD CONSTRAINT "_homepage_v_version_hero_slides_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_homepage_v"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "festivals_banner_phone_idx" ON "festivals" USING btree ("banner_phone_id");
  CREATE INDEX "festivals_banner_desktop_idx" ON "festivals" USING btree ("banner_desktop_id");
  CREATE INDEX "festivals_featured_idx" ON "festivals" USING btree ("featured_id");
  CREATE INDEX "festivals_updated_at_idx" ON "festivals" USING btree ("updated_at");
  CREATE INDEX "festivals_created_at_idx" ON "festivals" USING btree ("created_at");
  CREATE INDEX "homepage_hero_slides_order_idx" ON "homepage_hero_slides" USING btree ("_order");
  CREATE INDEX "homepage_hero_slides_parent_id_idx" ON "homepage_hero_slides" USING btree ("_parent_id");
  CREATE INDEX "homepage_hero_slides_product_idx" ON "homepage_hero_slides" USING btree ("product_id");
  CREATE INDEX "homepage_hero_slides_cutout_idx" ON "homepage_hero_slides" USING btree ("cutout_id");
  CREATE INDEX "_homepage_v_version_hero_slides_order_idx" ON "_homepage_v_version_hero_slides" USING btree ("_order");
  CREATE INDEX "_homepage_v_version_hero_slides_parent_id_idx" ON "_homepage_v_version_hero_slides" USING btree ("_parent_id");
  CREATE INDEX "_homepage_v_version_hero_slides_product_idx" ON "_homepage_v_version_hero_slides" USING btree ("product_id");
  CREATE INDEX "_homepage_v_version_hero_slides_cutout_idx" ON "_homepage_v_version_hero_slides" USING btree ("cutout_id");
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_festivals_fk" FOREIGN KEY ("festivals_id") REFERENCES "public"."festivals"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "payload_locked_documents_rels_festivals_id_idx" ON "payload_locked_documents_rels" USING btree ("festivals_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "festivals" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "homepage_hero_slides" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_homepage_v_version_hero_slides" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "festivals" CASCADE;
  DROP TABLE "homepage_hero_slides" CASCADE;
  DROP TABLE "_homepage_v_version_hero_slides" CASCADE;
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_festivals_fk";
  
  DROP INDEX "payload_locked_documents_rels_festivals_id_idx";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "festivals_id";
  DROP TYPE "public"."enum_festivals_palette";
  DROP TYPE "public"."enum_festivals_effect";`)
}
