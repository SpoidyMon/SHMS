/*
  Warnings:

  - You are about to drop the column `capcity` on the `Table` table. All the data in the column will be lost.
  - Added the required column `capacity` to the `Table` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "Table" DROP COLUMN "capcity",
ADD COLUMN     "capacity" INTEGER NOT NULL;
