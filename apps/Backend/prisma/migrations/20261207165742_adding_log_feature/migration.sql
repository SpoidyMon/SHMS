-- CreateTable
CREATE TABLE "Auditlog" (
    "id" TEXT NOT NULL,
    "actorId" INTEGER,
    "actorRole" TEXT,
    "action" TEXT NOT NULL,
    "entityType" TEXT NOT NULL,
    "entityId" INTEGER,
    "metadata" JSONB,
    "ip" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Auditlog_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "Auditlog_actorId_idx" ON "Auditlog"("actorId");

-- CreateIndex
CREATE INDEX "Auditlog_entityType_entityId_idx" ON "Auditlog"("entityType", "entityId");

-- CreateIndex
CREATE INDEX "Auditlog_createdAt_idx" ON "Auditlog"("createdAt");

-- AddForeignKey
ALTER TABLE "Auditlog" ADD CONSTRAINT "Auditlog_actorId_fkey" FOREIGN KEY ("actorId") REFERENCES "user"("id") ON DELETE SET NULL ON UPDATE CASCADE;
