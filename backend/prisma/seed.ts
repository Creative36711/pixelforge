import { PrismaClient, Genre } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  const games = [
    {
      slug: 'pixel-runner',
      title: 'Pixel Runner',
      description: 'A fast-paced pixel art runner. Jump over obstacles, collect coins, and reach the finish line!',
      shortDesc: 'Fast-paced pixel art runner',
      price: 0,
      coverUrl: '/images/games/pixel-runner-cover.jpg',
      screenshots: ['/images/games/pixel-runner-1.jpg', '/images/games/pixel-runner-2.jpg'],
      genre: Genre.RUNNER,
      tags: ['пиксельарт', 'казуальная', 'быстрая'],
      isFree: true,
      // ❌ gameUrl убран
      avgPlayTime: 15,
      version: '1.1.0',
    },
    {
      slug: 'dungeon-escape',
      title: 'Dungeon Escape',
      description: 'Navigate through dark dungeons, solve puzzles, and find the exit.',
      shortDesc: 'Puzzle dungeon crawler',
      price: 0,
      coverUrl: '/images/games/dungeon-escape-cover.jpg',
      screenshots: ['/images/games/dungeon-escape-1.jpg', '/images/games/dungeon-escape-2.jpg'],
      genre: Genre.PUZZLE,
      tags: ['головоломка', 'минимализм', 'данжен'],
      isFree: true,
      avgPlayTime: 30,
      version: '1.0.0',
    },
    {
      slug: 'dungeons-of-doom',
      title: 'Dungeons of Doom',
      description: 'Пробирайтесь сквозь тёмные подземелья, сражайтесь с монстрами и найдите выход. Полноценный D&D рогалик с инвентарём, классами и боссами!',
      shortDesc: 'D&D рогалик-данжен',
      price: 0,
      coverUrl: '/images/games/dungeon-escape-cover.jpg',
      screenshots: [],
      genre: Genre.ROGUELIKE,
      tags: ['данжен', 'рогалик', 'RPG', 'пиксельарт'],
      isFree: true,
      avgPlayTime: 30,
      version: '1.0.0',
    },
    {
      slug: 'space-defender',
      title: 'Space Defender',
      description: 'Defend your space station from waves of alien invaders.',
      shortDesc: 'Space shoot-em-up',
      price: 150,
      coverUrl: '/images/games/space-defender-cover.jpg',
      screenshots: ['/images/games/space-defender-1.jpg', '/images/games/space-defender-2.jpg'],
      genre: Genre.SHOOTER,
      tags: ['космос', 'пиксельарт', 'экшн'],
      isFree: false,
      avgPlayTime: 25,
      version: '1.0.0',
    },
    {
      slug: 'shadow-stealth',
      title: 'Shadow Stealth',
      description: 'Sneak through enemy territory using shadows and stealth.',
      shortDesc: 'Stealth action platformer',
      price: 200,
      coverUrl: '/images/games/shadow-stealth-cover.jpg',
      screenshots: ['/images/games/shadow-stealth-1.jpg', '/images/games/shadow-stealth-2.jpg'],
      genre: Genre.STEALTH,
      tags: ['стелс', 'хоррор', 'минимализм'],
      isFree: false,
      avgPlayTime: 40,
      version: '1.0.0',
    },
    {
      slug: 'tiny-quest',
      title: 'Tiny Quest RPG',
      description: 'An adorable mini RPG where you level up your hero, fight monsters, and save the tiny kingdom!',
      shortDesc: 'Mini RPG adventure',
      price: 250,
      coverUrl: '/images/games/tiny-quest-cover.jpg',
      screenshots: ['/images/games/tiny-quest-1.jpg', '/images/games/tiny-quest-2.jpg'],
      genre: Genre.RPG,
      tags: ['RPG', 'пиксельарт', 'комедия', 'приключение'],
      isFree: false,
      avgPlayTime: 60,
      version: '1.0.0',
    },
  ];

  for (const game of games) {
    await prisma.game.upsert({
      where: { slug: game.slug },
      update: game,
      create: game,
    });
  }

  const pixelRunner = await prisma.game.findUnique({ where: { slug: 'pixel-runner' } });
  if (pixelRunner) {
    await prisma.gamePatch.upsert({
      where: { id: 'patch-pr-1' },
      update: {},
      create: {
        id: 'patch-pr-1',
        gameId: pixelRunner.id,
        version: '1.1.0',
        title: 'Обновление скорости и новые препятствия',
        content: '• Добавлены новые виды препятствий\n• Улучшена физика прыжков\n• Исправлены мелкие баги',
      },
    });
    await prisma.gamePatch.upsert({
      where: { id: 'patch-pr-0' },
      update: {},
      create: {
        id: 'patch-pr-0',
        gameId: pixelRunner.id,
        version: '1.0.0',
        title: 'Релиз игры',
        content: '• Первый релиз Pixel Runner\n• 10 уровней',
      },
    });
  }

  console.log(`✅ Seeded ${games.length} games`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });