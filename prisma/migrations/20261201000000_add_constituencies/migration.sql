-- AlterTable
ALTER TABLE "HiringRequest" ADD COLUMN     "workLocationConstituencyId" TEXT;

-- AlterTable
ALTER TABLE "ProfessionalProfile" ADD COLUMN     "constituencyId" TEXT;

-- AlterTable
ALTER TABLE "ProfessionalServiceArea" ADD COLUMN     "constituencyId" TEXT;

-- AlterTable
ALTER TABLE "ServiceRequest" ADD COLUMN     "constituencyId" TEXT;

-- AlterTable
ALTER TABLE "Town" ADD COLUMN     "constituencyId" TEXT;

-- CreateTable
CREATE TABLE "Constituency" (
    "id" TEXT NOT NULL,
    "countyId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Constituency_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "Constituency_countyId_idx" ON "Constituency"("countyId");

-- CreateIndex
CREATE UNIQUE INDEX "Constituency_countyId_slug_key" ON "Constituency"("countyId", "slug");

-- CreateIndex
CREATE INDEX "HiringRequest_workLocationConstituencyId_idx" ON "HiringRequest"("workLocationConstituencyId");

-- CreateIndex
CREATE INDEX "ProfessionalProfile_constituencyId_idx" ON "ProfessionalProfile"("constituencyId");

-- CreateIndex
CREATE INDEX "ServiceRequest_constituencyId_idx" ON "ServiceRequest"("constituencyId");

-- CreateIndex
CREATE INDEX "Town_constituencyId_idx" ON "Town"("constituencyId");

-- AddForeignKey
ALTER TABLE "HiringRequest" ADD CONSTRAINT "HiringRequest_workLocationConstituencyId_fkey" FOREIGN KEY ("workLocationConstituencyId") REFERENCES "Constituency"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Constituency" ADD CONSTRAINT "Constituency_countyId_fkey" FOREIGN KEY ("countyId") REFERENCES "County"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Town" ADD CONSTRAINT "Town_constituencyId_fkey" FOREIGN KEY ("constituencyId") REFERENCES "Constituency"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProfessionalProfile" ADD CONSTRAINT "ProfessionalProfile_constituencyId_fkey" FOREIGN KEY ("constituencyId") REFERENCES "Constituency"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProfessionalServiceArea" ADD CONSTRAINT "ProfessionalServiceArea_constituencyId_fkey" FOREIGN KEY ("constituencyId") REFERENCES "Constituency"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ServiceRequest" ADD CONSTRAINT "ServiceRequest_constituencyId_fkey" FOREIGN KEY ("constituencyId") REFERENCES "Constituency"("id") ON DELETE SET NULL ON UPDATE CASCADE;
