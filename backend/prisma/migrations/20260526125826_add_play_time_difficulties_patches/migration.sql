-- AlterTable
ALTER TABLE "games" ADD COLUMN     "avg_play_time" INTEGER NOT NULL DEFAULT 30,
ADD COLUMN     "difficulties" "Difficulty"[];

-- CreateTable
CREATE TABLE "game_patches" (
    "id" TEXT NOT NULL,
    "game_id" TEXT NOT NULL,
    "version" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "content" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "game_patches_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "game_patches" ADD CONSTRAINT "game_patches_game_id_fkey" FOREIGN KEY ("game_id") REFERENCES "games"("id") ON DELETE CASCADE ON UPDATE CASCADE;
