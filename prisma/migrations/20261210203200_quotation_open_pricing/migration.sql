-- AlterEnum
ALTER TYPE "PricingMethod" ADD VALUE 'OPEN';

-- AlterTable
ALTER TABLE "Quotation" ALTER COLUMN "amount" DROP NOT NULL;
