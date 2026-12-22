/*
  Warnings:

  - You are about to drop the column `difficulty` on the `game_results` table. All the data in the column will be lost.
  - You are about to drop the column `difficulties` on the `games` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "game_results" DROP COLUMN "difficulty";

-- AlterTable
ALTER TABLE "games" DROP COLUMN "difficulties";

-- DropEnum
DROP TYPE "Difficulty";
