import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { QueryGamesDto } from './dto/query-games.dto';
import { CreateGameDto } from './dto/create-game.dto';
import { Prisma } from '@prisma/client';

// Роли с полным доступом (включая ранний доступ)
const EARLY_ACCESS_ROLES = ['PREMIUM', 'TESTER', 'MODERATOR', 'DEVELOPER'];

@Injectable()
export class GamesService {
  constructor(private prisma: PrismaService) {}

  private normalizeYoutubeId(value?: string | null): string | undefined {
    if (!value?.trim()) return undefined;

    const input = value.trim();

    if (/^[a-zA-Z0-9_-]{11}$/.test(input)) {
      return input;
    }

    return (
      input.match(/youtube\.com\/shorts\/([a-zA-Z0-9_-]{11})/)?.[1] ||
      input.match(/[?&]v=([a-zA-Z0-9_-]{11})/)?.[1] ||
      input.match(/youtu\.be\/([a-zA-Z0-9_-]{11})/)?.[1] ||
      input.match(/youtube\.com\/embed\/([a-zA-Z0-9_-]{11})/)?.[1] ||
      undefined
    );
  }

  async findAll(query: QueryGamesDto) {
    const {
      search,
      genre,
      tag,
      sortBy,
      page = 1,
      limit = 20,
      maxPrice,
      freeOnly,
    } = query;

    // ✅ Показываем: активные игры + игры в раннем доступе
    // Деактивированные (isActive=false, isEarlyAccess=false) — скрыты
    const where: Prisma.GameWhereInput = {
      OR: [
        { isActive: true },
        { isEarlyAccess: true },
      ],
    };

    if (search) {
      where.AND = [
        {
          OR: [
            { title: { contains: search, mode: 'insensitive' } },
            { description: { contains: search, mode: 'insensitive' } },
          ],
        },
      ];
    }
    if (genre) {
      where.AND = [...((where.AND as any[]) || []), { genre }];
    }
    if (tag) {
      where.AND = [...((where.AND as any[]) || []), { tags: { has: tag } }];
    }
    if (maxPrice !== undefined) {
      where.AND = [...((where.AND as any[]) || []), { price: { lte: maxPrice } }];
    }
    if (freeOnly) {
      where.AND = [...((where.AND as any[]) || []), { isFree: true }];
    }

    let orderBy: Prisma.GameOrderByWithRelationInput = { createdAt: 'desc' };
    switch (sortBy) {
      case 'price':   orderBy = { price: 'asc' }; break;
      case 'rating':  orderBy = { avgRating: 'desc' }; break;
      case 'popular': orderBy = { totalPlays: 'desc' }; break;
      case 'updated': orderBy = { updatedAt: 'desc' }; break;
      default:        orderBy = { createdAt: 'desc' };
    }

    const [games, total] = await Promise.all([
      this.prisma.game.findMany({
        where,
        orderBy,
        skip: (page - 1) * limit,
        take: limit,
      }),
      this.prisma.game.count({ where }),
    ]);

    return {
      games,
      total,
      page,
      totalPages: Math.ceil(total / limit),
    };
  }

  async findBySlug(slug: string) {
    // ✅ Находим активные или в раннем доступе
    const game = await this.prisma.game.findFirst({
      where: {
        slug,
        OR: [
          { isActive: true },
          { isEarlyAccess: true },
        ],
      },
      include: {
        reviews: {
          include: {
            user: {
              select: {
                id: true,
                username: true,
                avatarUrl: true,
                rank: true,
                role: true,
              },
            },
          },
          orderBy: { createdAt: 'desc' },
          take: 20,
        },
        patches: {
          orderBy: { createdAt: 'desc' },
        },
        _count: {
          select: {
            reviews: true,
            gameResults: true,
          },
        },
      },
    });

    if (!game) throw new NotFoundException('Игра не найдена');

    const positiveReviews = await this.prisma.review.count({
      where: { gameId: game.id, isPositive: true },
    });

    return {
      ...game,
      positiveReviews,
      negativeReviews: game._count.reviews - positiveReviews,
      positivePercent:
        game._count.reviews > 0
          ? Math.round((positiveReviews / game._count.reviews) * 100)
          : 0,
    };
  }

  async create(dto: CreateGameDto) {
    return this.prisma.game.create({
      data: {
        ...dto,
        youtubeVideoId: this.normalizeYoutubeId(dto.youtubeVideoId),
      },
    });
  }

  async getAllTags() {
    const games = await this.prisma.game.findMany({
      where: {
        OR: [
          { isActive: true },
          { isEarlyAccess: true },
        ],
      },
      select: { tags: true },
    });

    const tagSet = new Set<string>();
    games.forEach((g) => g.tags.forEach((t) => tagSet.add(t)));
    return Array.from(tagSet).sort();
  }
}