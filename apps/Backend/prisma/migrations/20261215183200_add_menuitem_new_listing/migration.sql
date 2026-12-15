-- AlterTable
ALTER TABLE "MenuItem" ADD COLUMN     "newListing" BOOLEAN NOT NULL DEFAULT false;

-- CreateIndex
CREATE UNIQUE INDEX "Hotel_ownerId_name_key" ON "Hotel"("ownerId", "name");
