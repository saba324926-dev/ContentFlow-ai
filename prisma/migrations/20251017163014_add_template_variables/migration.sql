-- AlterTable
ALTER TABLE "templates" ADD COLUMN     "createdBy" TEXT,
ADD COLUMN     "isCustom" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "structure" JSONB,
ADD COLUMN     "systemPrompt" TEXT,
ADD COLUMN     "variables" JSONB NOT NULL DEFAULT '[]',
ADD COLUMN     "workspaceId" TEXT;

-- CreateIndex
CREATE INDEX "templates_workspaceId_idx" ON "templates"("workspaceId");

-- CreateIndex
CREATE INDEX "templates_createdBy_idx" ON "templates"("createdBy");

-- AddForeignKey
ALTER TABLE "templates" ADD CONSTRAINT "templates_createdBy_fkey" FOREIGN KEY ("createdBy") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "templates" ADD CONSTRAINT "templates_workspaceId_fkey" FOREIGN KEY ("workspaceId") REFERENCES "workspaces"("id") ON DELETE CASCADE ON UPDATE CASCADE;
