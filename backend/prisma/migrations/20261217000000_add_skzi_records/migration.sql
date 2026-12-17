-- CreateTable
CREATE TABLE "public"."SkziRecord" (
    "id" SERIAL NOT NULL,
    "employeeName" TEXT NOT NULL,
    "positionDepartment" TEXT NOT NULL DEFAULT '',
    "carrierType" TEXT NOT NULL DEFAULT '',
    "carrierNumber" TEXT NOT NULL DEFAULT '',
    "softwareVersion" TEXT NOT NULL DEFAULT '',
    "certExpirationDate" TIMESTAMP(3),
    "purpose" TEXT NOT NULL DEFAULT '',
    "note" TEXT NOT NULL DEFAULT '',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "SkziRecord_pkey" PRIMARY KEY ("id")
);
