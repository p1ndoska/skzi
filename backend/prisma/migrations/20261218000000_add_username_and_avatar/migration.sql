-- AlterTable
ALTER TABLE "public"."User" ALTER COLUMN "email" DROP NOT NULL;
ALTER TABLE "public"."User" ADD COLUMN "username" TEXT;
ALTER TABLE "public"."User" ADD COLUMN "avatarUrl" TEXT;

-- Populate username for existing users
UPDATE "public"."User"
SET "username" = CASE
  WHEN "email" = 'admin@skzi.local' THEN 'admin'
  WHEN "email" IS NOT NULL THEN "email"
  ELSE 'user_' || "id"::text
END
WHERE "username" IS NULL;

ALTER TABLE "public"."User" ALTER COLUMN "username" SET NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "User_username_key" ON "public"."User"("username");
