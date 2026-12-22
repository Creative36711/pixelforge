-- CreateEnum
CREATE TYPE "UserRole" AS ENUM ('USER', 'PREMIUM', 'TESTER', 'MODERATOR', 'DEVELOPER');

-- AlterEnum
ALTER TYPE "TransactionType" ADD VALUE 'ADMIN_ADJUSTMENT';

-- AlterTable
ALTER TABLE "user_games" ADD COLUMN     "is_temporary" BOOLEAN NOT NULL DEFAULT false;

-- AlterTable
ALTER TABLE "users" ADD COLUMN     "role" "UserRole" NOT NULL DEFAULT 'USER';
