/*
  Warnings:

  - You are about to drop the column `game_url` on the `games` table. All the data in the column will be lost.

*/
-- AlterEnum
-- This migration adds more than one value to an enum.
-- With PostgreSQL versions 11 and earlier, this is not possible
-- in a single migration. This can be worked around by creating
-- multiple migrations, each migration adding only one value to
-- the enum.


ALTER TYPE "Genre" ADD VALUE 'FIGHTING';
ALTER TYPE "Genre" ADD VALUE 'SIMULATION';
ALTER TYPE "Genre" ADD VALUE 'SPORTS';
ALTER TYPE "Genre" ADD VALUE 'RACING';
ALTER TYPE "Genre" ADD VALUE 'SURVIVAL';
ALTER TYPE "Genre" ADD VALUE 'SANDBOX';
ALTER TYPE "Genre" ADD VALUE 'METROIDVANIA';
ALTER TYPE "Genre" ADD VALUE 'ROGUELIKE';
ALTER TYPE "Genre" ADD VALUE 'TOWER_DEFENSE';
ALTER TYPE "Genre" ADD VALUE 'VISUAL_NOVEL';

-- AlterTable
ALTER TABLE "games" DROP COLUMN "game_url";
