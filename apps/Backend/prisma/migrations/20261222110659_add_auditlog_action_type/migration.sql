-- CreateEnum
CREATE TYPE "AuditActionType" AS ENUM ('CREATE', 'UPDATE', 'DELETE', 'ORDER', 'AUTH', 'OTHER');

-- AlterTable
ALTER TABLE "Auditlog" ADD COLUMN     "actionType" "AuditActionType" NOT NULL DEFAULT 'OTHER';

-- CreateIndex
CREATE INDEX "Auditlog_actionType_idx" ON "Auditlog"("actionType");
