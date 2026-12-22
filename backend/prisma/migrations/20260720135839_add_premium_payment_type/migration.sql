-- CreateEnum
CREATE TYPE "PaymentType" AS ENUM ('SPARKS', 'PREMIUM');

-- AlterTable
ALTER TABLE "yoomoney_payments" ADD COLUMN     "premium_months" INTEGER,
ADD COLUMN     "type" "PaymentType" NOT NULL DEFAULT 'SPARKS',
ALTER COLUMN "sparks" SET DEFAULT 0;
