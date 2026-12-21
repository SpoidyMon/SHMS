-- CreateEnum
CREATE TYPE "TableSize" AS ENUM ('SMALL', 'MEDIUM', 'LARGE');

-- AlterTable
ALTER TABLE "Table" ADD COLUMN     "floor" TEXT NOT NULL DEFAULT 'Ground',
ADD COLUMN     "reservationTime" TIMESTAMP(3),
ADD COLUMN     "tableSize" "TableSize" NOT NULL DEFAULT 'MEDIUM';
