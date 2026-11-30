-- CreateEnum
CREATE TYPE "AvailabilityType" AS ENUM ('CASUAL', 'HOURLY', 'DAILY', 'PER_JOB', 'CONTRACT');

-- AlterTable
ALTER TABLE "HiringRequest" ADD COLUMN     "workLocationCountyId" TEXT,
ADD COLUMN     "workLocationTownId" TEXT;

-- AlterTable
ALTER TABLE "ProfessionalProfile" ADD COLUMN     "availabilityType" "AvailabilityType",
ADD COLUMN     "countyId" TEXT,
ADD COLUMN     "experienceYears" INTEGER,
ADD COLUMN     "neighbourhoodId" TEXT,
ADD COLUMN     "townId" TEXT;

-- AlterTable
ALTER TABLE "ServiceCategory" ADD COLUMN     "requiresVerification" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "subcategoryId" TEXT;

-- AlterTable
ALTER TABLE "ServiceRequest" ADD COLUMN     "countyId" TEXT,
ADD COLUMN     "townId" TEXT;

-- CreateTable
CREATE TABLE "MainCategory" (
    "id" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "icon" TEXT,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "MainCategory_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Subcategory" (
    "id" TEXT NOT NULL,
    "mainCategoryId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Subcategory_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "County" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "latitude" DOUBLE PRECISION,
    "longitude" DOUBLE PRECISION,

    CONSTRAINT "County_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Town" (
    "id" TEXT NOT NULL,
    "countyId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "latitude" DOUBLE PRECISION,
    "longitude" DOUBLE PRECISION,

    CONSTRAINT "Town_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Neighbourhood" (
    "id" TEXT NOT NULL,
    "townId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "latitude" DOUBLE PRECISION,
    "longitude" DOUBLE PRECISION,

    CONSTRAINT "Neighbourhood_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "MainCategory_code_key" ON "MainCategory"("code");

-- CreateIndex
CREATE UNIQUE INDEX "MainCategory_name_key" ON "MainCategory"("name");

-- CreateIndex
CREATE UNIQUE INDEX "MainCategory_slug_key" ON "MainCategory"("slug");

-- CreateIndex
CREATE INDEX "Subcategory_mainCategoryId_idx" ON "Subcategory"("mainCategoryId");

-- CreateIndex
CREATE UNIQUE INDEX "Subcategory_mainCategoryId_slug_key" ON "Subcategory"("mainCategoryId", "slug");

-- CreateIndex
CREATE UNIQUE INDEX "County_name_key" ON "County"("name");

-- CreateIndex
CREATE UNIQUE INDEX "County_slug_key" ON "County"("slug");

-- CreateIndex
CREATE INDEX "Town_countyId_idx" ON "Town"("countyId");

-- CreateIndex
CREATE UNIQUE INDEX "Town_countyId_slug_key" ON "Town"("countyId", "slug");

-- CreateIndex
CREATE INDEX "Neighbourhood_townId_idx" ON "Neighbourhood"("townId");

-- CreateIndex
CREATE UNIQUE INDEX "Neighbourhood_townId_slug_key" ON "Neighbourhood"("townId", "slug");

-- CreateIndex
CREATE INDEX "HiringRequest_workLocationCountyId_idx" ON "HiringRequest"("workLocationCountyId");

-- CreateIndex
CREATE INDEX "HiringRequest_workLocationTownId_idx" ON "HiringRequest"("workLocationTownId");

-- CreateIndex
CREATE INDEX "ProfessionalProfile_countyId_idx" ON "ProfessionalProfile"("countyId");

-- CreateIndex
CREATE INDEX "ProfessionalProfile_townId_idx" ON "ProfessionalProfile"("townId");

-- CreateIndex
CREATE INDEX "ServiceCategory_subcategoryId_idx" ON "ServiceCategory"("subcategoryId");

-- CreateIndex
CREATE INDEX "ServiceRequest_countyId_idx" ON "ServiceRequest"("countyId");

-- CreateIndex
CREATE INDEX "ServiceRequest_townId_idx" ON "ServiceRequest"("townId");

-- AddForeignKey
ALTER TABLE "HiringRequest" ADD CONSTRAINT "HiringRequest_workLocationCountyId_fkey" FOREIGN KEY ("workLocationCountyId") REFERENCES "County"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "HiringRequest" ADD CONSTRAINT "HiringRequest_workLocationTownId_fkey" FOREIGN KEY ("workLocationTownId") REFERENCES "Town"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ServiceCategory" ADD CONSTRAINT "ServiceCategory_subcategoryId_fkey" FOREIGN KEY ("subcategoryId") REFERENCES "Subcategory"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Subcategory" ADD CONSTRAINT "Subcategory_mainCategoryId_fkey" FOREIGN KEY ("mainCategoryId") REFERENCES "MainCategory"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Town" ADD CONSTRAINT "Town_countyId_fkey" FOREIGN KEY ("countyId") REFERENCES "County"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Neighbourhood" ADD CONSTRAINT "Neighbourhood_townId_fkey" FOREIGN KEY ("townId") REFERENCES "Town"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProfessionalProfile" ADD CONSTRAINT "ProfessionalProfile_countyId_fkey" FOREIGN KEY ("countyId") REFERENCES "County"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProfessionalProfile" ADD CONSTRAINT "ProfessionalProfile_townId_fkey" FOREIGN KEY ("townId") REFERENCES "Town"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProfessionalProfile" ADD CONSTRAINT "ProfessionalProfile_neighbourhoodId_fkey" FOREIGN KEY ("neighbourhoodId") REFERENCES "Neighbourhood"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ServiceRequest" ADD CONSTRAINT "ServiceRequest_countyId_fkey" FOREIGN KEY ("countyId") REFERENCES "County"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ServiceRequest" ADD CONSTRAINT "ServiceRequest_townId_fkey" FOREIGN KEY ("townId") REFERENCES "Town"("id") ON DELETE SET NULL ON UPDATE CASCADE;
