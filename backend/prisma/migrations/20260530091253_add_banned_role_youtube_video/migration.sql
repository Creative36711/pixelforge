-- AlterEnum
ALTER TYPE "UserRole" ADD VALUE 'BANNED';

-- AlterTable
ALTER TABLE "games" ADD COLUMN     "youtube_video_id" TEXT;
