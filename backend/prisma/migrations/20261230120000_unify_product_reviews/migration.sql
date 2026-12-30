-- CreateTable: unified product_reviews (1 rating & optional written review per user per product)
CREATE TABLE "product_reviews" (
    "id" SERIAL NOT NULL,
    "user_id" UUID NOT NULL,
    "product_id" INTEGER NOT NULL,
    "rating" INTEGER NOT NULL,
    "review" TEXT,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "product_reviews_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "product_reviews_user_id_idx" ON "product_reviews"("user_id");

-- CreateIndex
CREATE INDEX "product_reviews_product_id_idx" ON "product_reviews"("product_id");

-- CreateIndex
CREATE UNIQUE INDEX "product_reviews_user_id_product_id_key" ON "product_reviews"("user_id", "product_id");

-- AddForeignKey
ALTER TABLE "product_reviews" ADD CONSTRAINT "product_reviews_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "product_reviews" ADD CONSTRAINT "product_reviews_product_id_fkey" FOREIGN KEY ("product_id") REFERENCES "products"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- Preserve existing ratings and comments before dropping legacy tables
WITH latest_comments AS (
    SELECT DISTINCT ON ("user_id", "product_id")
        "user_id",
        "product_id",
        "comment",
        "created_at",
        "updated_at"
    FROM "product_comments"
    ORDER BY "user_id", "product_id", "created_at" DESC, "id" DESC
),
merged AS (
    SELECT
        COALESCE(r."user_id", c."user_id") AS "user_id",
        COALESCE(r."product_id", c."product_id") AS "product_id",
        COALESCE(r."rating", 5) AS "rating",
        c."comment" AS "review",
        LEAST(
            COALESCE(r."created_at", c."created_at"),
            COALESCE(c."created_at", r."created_at")
        ) AS "created_at",
        GREATEST(
            COALESCE(r."updated_at", c."updated_at"),
            COALESCE(c."updated_at", r."updated_at")
        ) AS "updated_at"
    FROM "rated_products" r
    FULL OUTER JOIN latest_comments c
        ON r."user_id" = c."user_id" AND r."product_id" = c."product_id"
)
INSERT INTO "product_reviews" ("user_id", "product_id", "rating", "review", "created_at", "updated_at")
SELECT "user_id", "product_id", "rating", "review", "created_at", "updated_at"
FROM merged
ON CONFLICT ("user_id", "product_id") DO NOTHING;

-- Recalculate products.reviews_count from real written reviews
UPDATE "products" p
SET "reviews_count" = COALESCE((
    SELECT COUNT(*)::INTEGER
    FROM "product_reviews" pr
    WHERE pr."product_id" = p."id" AND pr."review" IS NOT NULL AND BTRIM(pr."review") <> ''
), 0);

-- Enable Row Level Security (consistent with all other public tables)
ALTER TABLE "product_reviews" ENABLE ROW LEVEL SECURITY;

-- DropForeignKey
ALTER TABLE "product_comments" DROP CONSTRAINT "product_comments_product_id_fkey";

-- DropForeignKey
ALTER TABLE "product_comments" DROP CONSTRAINT "product_comments_user_id_fkey";

-- DropForeignKey
ALTER TABLE "rated_products" DROP CONSTRAINT "rated_products_product_id_fkey";

-- DropForeignKey
ALTER TABLE "rated_products" DROP CONSTRAINT "rated_products_user_id_fkey";

-- AlterTable: remove legacy static reviews array from products
ALTER TABLE "products" DROP COLUMN "reviews";

-- DropTable
DROP TABLE "product_comments";

-- DropTable
DROP TABLE "rated_products";
