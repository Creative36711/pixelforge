import {
  Injectable, NotFoundException, ConflictException, ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateReviewDto } from './dto/create-review.dto';
import { RANKS } from '../common/helpers/rank.helper';
import { canReviewByRole } from '../common/helpers/roles.helper';

// 2-й ранг = индекс 1 ("Игрок")
const MIN_RANK_INDEX_TO_REVIEW = 1;

@Injectable()
export class ReviewsService {
  constructor(private prisma: PrismaService) {}

  async create(userId: string, dto: CreateReviewDto) {
    const game = await this.prisma.game.findUnique({ where: { slug: dto.gameSlug } });
    if (!game) throw new NotFoundException('Game not found');

    // Получаем пользователя для проверки ранга и роли
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { rank: true, role: true },
    });
    if (!user) throw new NotFoundException('User not found');

    const hasRoleAccess = canReviewByRole(user.role);
    const rankIndex = RANKS.findIndex(r => r.name === user.rank);
    const hasRankAccess = rankIndex >= MIN_RANK_INDEX_TO_REVIEW;

    if (!hasRoleAccess && !hasRankAccess) {
      const requiredRank = RANKS[MIN_RANK_INDEX_TO_REVIEW].name;
      throw new ForbiddenException(
        `Отзывы можно писать начиная с ранга "${requiredRank}" или при наличии Premium/Tester/Moderator/Developer роли`,
      );
    }

    const existing = await this.prisma.review.findUnique({
      where: { userId_gameId: { userId, gameId: game.id } },
    });
    if (existing) throw new ConflictException('Review already exists');

    const review = await this.prisma.review.create({
      data: { userId, gameId: game.id, isPositive: dto.isPositive, content: dto.content },
      include: {
        user: { select: { username: true, avatarUrl: true, rank: true, role: true } },
      },
    });

    await this.updateGameRating(game.id);

    return review;
  }

  private async updateGameRating(gameId: string) {
    const stats = await this.prisma.review.aggregate({ where: { gameId }, _count: true });
    const positiveCount = await this.prisma.review.count({ where: { gameId, isPositive: true } });
    const avgRating = stats._count > 0 ? (positiveCount / stats._count) * 100 : 0;

    await this.prisma.game.update({
      where: { id: gameId },
      data: { avgRating: Math.round(avgRating), totalReviews: stats._count },
    });
  }

  async getByGame(gameSlug: string, page = 1, limit = 20) {
    const game = await this.prisma.game.findUnique({ where: { slug: gameSlug } });
    if (!game) throw new NotFoundException('Game not found');

    const [reviews, total] = await Promise.all([
      this.prisma.review.findMany({
        where: { gameId: game.id },
        include: {
          user: { select: { username: true, avatarUrl: true, rank: true, role: true } },
        },
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      this.prisma.review.count({ where: { gameId: game.id } }),
    ]);

    return { reviews, total, page };
  }
}