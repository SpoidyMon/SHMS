/*
  Warnings:

  - The values [VegNon] on the enum `VegNonveg` will be removed. If these variants are still used in the database, this will fail.

*/
-- CreateEnum
CREATE TYPE "TableStatus" AS ENUM ('AVAILABLE', 'OCCUPIED', 'RESERVED', 'OUT_OF_SERVICE');

-- AlterEnum
BEGIN;
CREATE TYPE "VegNonveg_new" AS ENUM ('VEG', 'NONVEG');
ALTER TABLE "MenuItem" ALTER COLUMN "isVeg" TYPE "VegNonveg_new" USING ("isVeg"::text::"VegNonveg_new");
ALTER TYPE "VegNonveg" RENAME TO "VegNonveg_old";
ALTER TYPE "VegNonveg_new" RENAME TO "VegNonveg";
DROP TYPE "public"."VegNonveg_old";
COMMIT;

-- AlterTable
ALTER TABLE "MenuItem" ALTER COLUMN "isDeleted" SET DEFAULT false,
ALTER COLUMN "isAvailable" SET DEFAULT true;

-- CreateTable
CREATE TABLE "Table" (
    "id" TEXT NOT NULL,
    "number" INTEGER NOT NULL,
    "capcity" INTEGER NOT NULL,
    "status" "TableStatus" NOT NULL DEFAULT 'AVAILABLE',
    "qrToken" TEXT NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Table_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Table_number_key" ON "Table"("number");

-- CreateIndex
CREATE UNIQUE INDEX "Table_qrToken_key" ON "Table"("qrToken");
