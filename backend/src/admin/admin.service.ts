import {
  Injectable, NotFoundException, BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { UsersService } from '../users/users.service';
import { GamesService } from '../games/games.service';
import {
  UpdateUserRoleDto, AdjustSparksDto, AdjustRatingDto,
  AdminUpdateGameDto, AdminCreatePatchDto, AdminUpdatePatchDto,
  BanUserDto, GrantPremiumDto,
} from './dto/admin.dto';
import { CreateGameDto } from '../games/dto/create-game.dto';
import { UserRole } from '@prisma/client';
import { hasFullAccess } from '../common/helpers/roles.helper';

@Injectable()
export class AdminService {
  constructor(
    private prisma: PrismaService,
    private usersService: UsersService,
    private gamesService: GamesService,
  ) {}

  // ─── YouTube ID нормализация ───────────────────────────

  private normalizeYoutubeId(value?: string | null): string | undefined {
    if (!value?.trim()) return undefined;
    const input = value.trim();

    if (/^[a-zA-Z0-9_-]{11}$/.test(input)) return input;

    return (
      input.match(/youtube\.com\/shorts\/([a-zA-Z0-9_-]{11})/)?.[1] ||
      input.match(/[?&]v=([a-zA-Z0-9_-]{11})/)?.[1] ||
      input.match(/youtu\.be\/([a-zA-Z0-9_-]{11})/)?.[1] ||
      input.match(/youtube\.com\/embed\/([a-zA-Z0-9_-]{11})/)?.[1] ||
      undefined
    );
  }

  // ─── СТАТИСТИКА ────────────────────────────────────────

  async getPlatformStats() {
    const [
      totalUsers, totalGames, totalPlays, totalTransactions,
      totalReviews, totalSparksInCirculation, activeGames,
      earlyAccessGames, newUsersToday, topGames, roleDistribution,
    ] = await Promise.all([
      this.prisma.user.count(),
      this.prisma.game.count(),
      this.prisma.gameResult.count(),
      this.prisma.transaction.count(),
      this.prisma.review.count(),
      this.prisma.user.aggregate({ _sum: { sparks: true } }),
      this.prisma.game.count({ where: { isActive: true, isEarlyAccess: false } }),
      this.prisma.game.count({ where: { isEarlyAccess: true } }),
      this.prisma.user.count({
        where: { createdAt: { gte: new Date(new Date().setHours(0, 0, 0, 0)) } },
      }),
      this.prisma.game.findMany({
        orderBy: { totalPlays: 'desc' },
        take: 5,
        select: { title: true, totalPlays: true, slug: true, avgRating: true },
      }),
      this.prisma.user.groupBy({ by: ['role'], _count: true }),
    ]);

    return {
      users: { total: totalUsers, newToday: newUsersToday },
      games: { total: totalGames, active: activeGames, earlyAccess: earlyAccessGames },
      activity: { totalPlays, totalReviews, totalTransactions },
      economy: { totalSparksInCirculation: totalSparksInCirculation._sum.sparks ?? 0 },
      topGames,
      roleDistribution: roleDistribution.map(r => ({ role: r.role, count: r._count })),
    };
  }

  // ─── ПОЛЬЗОВАТЕЛИ ──────────────────────────────────────

  async getUsers(page = 1, limit = 20, search?: string) {
    const where = search
      ? {
          OR: [
            { username: { contains: search, mode: 'insensitive' as const } },
            { email: { contains: search, mode: 'insensitive' as const } },
          ],
        }
      : {};

    const [users, total] = await Promise.all([
      this.prisma.user.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { createdAt: 'desc' },
        select: {
          id: true,
          username: true,
          email: true,
          role: true,
          rank: true,
          sparks: true,
          rating: true,
          isPremium: true,
          premiumUntil: true,
          createdAt: true,
          // ✅ Discord поля
          discordId: true,
          discordUsername: true,
          discordAvatar: true,
          _count: { select: { gameResults: true, reviews: true, library: true } },
        },
      }),
      this.prisma.user.count({ where }),
    ]);

    return { users, total, page, totalPages: Math.ceil(total / limit) };
  }

  async getUserById(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: {
        _count: {
          select: { gameResults: true, reviews: true, library: true, transactions: true },
        },
      },
    });
    if (!user) throw new NotFoundException('Пользователь не найден');
    return user;
  }

  async updateUserRole(userId: string, dto: UpdateUserRoleDto) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new NotFoundException('Пользователь не найден');

    const oldRole = user.role;
    const newRole = dto.role;
    const isPremium = newRole === UserRole.PREMIUM;

    await this.prisma.user.update({
      where: { id: userId },
      data: { role: newRole, isPremium, premiumUntil: isPremium ? null : undefined },
    });

    const hadFullAccess = hasFullAccess(oldRole, user.isPremium);
    const hasNewFullAccess = hasFullAccess(newRole, isPremium);

    if (hadFullAccess && !hasNewFullAccess) {
      await this.removeTemporaryGames(userId);
    }

    return { success: true, message: `Роль пользователя изменена на ${newRole}` };
  }

  // ─── PREMIUM ───────────────────────────────────────────

  async grantPremium(userId: string, dto: GrantPremiumDto, adminId: string) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new NotFoundException('Пользователь не найден');

    if (user.role === UserRole.DEVELOPER) {
      throw new BadRequestException('Нельзя изменить роль разработчика');
    }

    const now = new Date();

    const baseDate = (user.premiumUntil && user.premiumUntil > now)
      ? user.premiumUntil
      : now;

    const premiumUntil = new Date(baseDate);
    premiumUntil.setMonth(premiumUntil.getMonth() + dto.months);

    const monthLabels: Record<number, string> = {
      1: '1 месяц', 3: '3 месяца', 6: '6 месяцев', 12: '12 месяцев',
    };

    await this.prisma.$transaction([
      this.prisma.user.update({
        where: { id: userId },
        data: {
          role: UserRole.PREMIUM,
          isPremium: true,
          premiumUntil,
        },
      }),
      this.prisma.transaction.create({
        data: {
          userId,
          type: 'PREMIUM_PURCHASE',
          amount: 0,
          description: `Premium выдан администратором: ${monthLabels[dto.months] ?? `${dto.months} мес.`} (до ${premiumUntil.toLocaleDateString('ru-RU')})`,
        },
      }),
    ]);

    return {
      success: true,
      message: `Premium выдан до ${premiumUntil.toLocaleDateString('ru-RU')}`,
      premiumUntil,
    };
  }

  // ─── БАН ───────────────────────────────────────────────

  async banUser(userId: string, dto: BanUserDto, adminId: string) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new NotFoundException('Пользователь не найден');

    if (user.role === UserRole.BANNED) {
      throw new BadRequestException('Пользователь уже заблокирован');
    }

    if (user.role === UserRole.DEVELOPER) {
      throw new BadRequestException('Невозможно заблокировать разработчика');
    }

    const hadFullAccess = hasFullAccess(user.role, user.isPremium);

    await this.prisma.user.update({
      where: { id: userId },
      data: { role: UserRole.BANNED, isPremium: false },
    });

    if (hadFullAccess) {
      await this.removeTemporaryGames(userId);
    }

    return { success: true, message: `Пользователь ${user.username} заблокирован` };
  }

  async unbanUser(userId: string, adminId: string) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new NotFoundException('Пользователь не найден');

    if (user.role !== UserRole.BANNED) {
      throw new BadRequestException('Пользователь не заблокирован');
    }

    await this.prisma.user.update({
      where: { id: userId },
      data: { role: UserRole.USER },
    });

    return { success: true, message: `Пользователь ${user.username} разблокирован` };
  }

  async adjustSparks(userId: string, dto: AdjustSparksDto, adminId: string) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new NotFoundException('Пользователь не найден');

    await this.usersService.addSparks(userId, dto.amount);

    await this.prisma.transaction.create({
      data: {
        userId,
        type: 'ADMIN_ADJUSTMENT',
        amount: dto.amount,
        description: dto.reason ||
          `Административная корректировка Sparks (${dto.amount > 0 ? '+' : ''}${dto.amount})`,
      },
    });

    return {
      success: true,
      message: `Sparks ${dto.amount > 0 ? 'начислено' : 'списано'}: ${Math.abs(dto.amount)}`,
    };
  }

  async adjustRating(userId: string, dto: AdjustRatingDto, adminId: string) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new NotFoundException('Пользователь не найден');

    await this.usersService.addRating(userId, dto.amount);

    return {
      success: true,
      message: `Рейтинг ${dto.amount > 0 ? 'начислен' : 'списан'}: ${Math.abs(dto.amount)}`,
    };
  }

  // ─── ИГРЫ ──────────────────────────────────────────────

  async getGamesAdmin(page = 1, limit = 20, search?: string) {
    const where = search
      ? {
          OR: [
            { title: { contains: search, mode: 'insensitive' as const } },
            { slug: { contains: search, mode: 'insensitive' as const } },
          ],
        }
      : {};

    const [games, total] = await Promise.all([
      this.prisma.game.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          _count: { select: { patches: true, reviews: true, gameResults: true } },
        },
      }),
      this.prisma.game.count({ where }),
    ]);

    return { games, total, page, totalPages: Math.ceil(total / limit) };
  }

  async createGame(dto: CreateGameDto) {
    return this.gamesService.create({
      ...dto,
      isActive: false,
      isEarlyAccess: true,
    });
  }

  async updateGame(gameId: string, dto: AdminUpdateGameDto) {
    const game = await this.prisma.game.findUnique({ where: { id: gameId } });
    if (!game) throw new NotFoundException('Игра не найдена');

    const data: AdminUpdateGameDto = { ...dto };
    if (dto.youtubeVideoId !== undefined) {
      data.youtubeVideoId = this.normalizeYoutubeId(dto.youtubeVideoId) ?? '';
    }

    return this.prisma.game.update({
      where: { id: gameId },
      data,
    });
  }

  async deleteGame(gameId: string) {
    const game = await this.prisma.game.findUnique({ where: { id: gameId } });
    if (!game) throw new NotFoundException('Игра не найдена');

    await this.prisma.game.update({
      where: { id: gameId },
      data: { isActive: false },
    });

    return { success: true, message: 'Игра деактивирована' };
  }

  async hardDeleteGame(gameId: string) {
    const game = await this.prisma.game.findUnique({ where: { id: gameId } });
    if (!game) throw new NotFoundException('Игра не найдена');

    await this.prisma.game.delete({ where: { id: gameId } });

    return { success: true, message: `Игра "${game.title}" полностью удалена` };
  }

  // ─── ПАТЧИ ─────────────────────────────────────────────

  async createPatch(gameId: string, dto: AdminCreatePatchDto) {
    const game = await this.prisma.game.findUnique({ where: { id: gameId } });
    if (!game) throw new NotFoundException('Игра не найдена');

    const patch = await this.prisma.gamePatch.create({
      data: { gameId, version: dto.version, title: dto.title, content: dto.content },
    });

    await this.prisma.game.update({
      where: { id: gameId },
      data: { version: dto.version },
    });

    return patch;
  }

  async updatePatch(patchId: string, dto: AdminUpdatePatchDto) {
    const patch = await this.prisma.gamePatch.findUnique({ where: { id: patchId } });
    if (!patch) throw new NotFoundException('Патч не найден');

    return this.prisma.gamePatch.update({ where: { id: patchId }, data: dto });
  }

  async deletePatch(patchId: string) {
    const patch = await this.prisma.gamePatch.findUnique({ where: { id: patchId } });
    if (!patch) throw new NotFoundException('Патч не найден');

    await this.prisma.gamePatch.delete({ where: { id: patchId } });
    return { success: true };
  }

  async getPatches(gameId: string) {
    const game = await this.prisma.game.findUnique({ where: { id: gameId } });
    if (!game) throw new NotFoundException('Игра не найдена');

    const patches = await this.prisma.gamePatch.findMany({
      where: { gameId },
      orderBy: { createdAt: 'desc' },
    });

    return { patches };
  }

  // ─── ОТЗЫВЫ ────────────────────────────────────────────

  async getReviews(page = 1, limit = 30) {
    const [reviews, total] = await Promise.all([
      this.prisma.review.findMany({
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
        include: {
          user: { select: { id: true, username: true, rank: true, role: true } },
          game: { select: { id: true, title: true, slug: true } },
        },
      }),
      this.prisma.review.count(),
    ]);

    return { reviews, total, page, totalPages: Math.ceil(total / limit) };
  }

  async deleteReview(reviewId: string) {
    const review = await this.prisma.review.findUnique({ where: { id: reviewId } });
    if (!review) throw new NotFoundException('Отзыв не найден');

    await this.prisma.review.delete({ where: { id: reviewId } });
    await this.recalcGameRating(review.gameId);

    return { success: true };
  }

  // ─── ВСПОМОГАТЕЛЬНЫЕ ──────────────────────────────────

  private async recalcGameRating(gameId: string) {
    const stats = await this.prisma.review.aggregate({ where: { gameId }, _count: true });
    const positiveCount = await this.prisma.review.count({
      where: { gameId, isPositive: true },
    });
    const avgRating = stats._count > 0 ? (positiveCount / stats._count) * 100 : 0;
    await this.prisma.game.update({
      where: { id: gameId },
      data: { avgRating: Math.round(avgRating), totalReviews: stats._count },
    });
  }

  private async removeTemporaryGames(userId: string) {
    const userGames = await this.prisma.userGame.findMany({
      where: { userId, expiresAt: null },
      include: { game: { select: { isFree: true } } },
    });

    const toDelete = userGames
      .filter(ug => !ug.game.isFree)
      .map(ug => ug.id);

    if (toDelete.length === 0) return;

    await this.prisma.userGame.deleteMany({
      where: { id: { in: toDelete } },
    });
  }

  async getAllTransactions(page = 1, limit = 50, userId?: string, type?: string) {
    const where: any = {};
    if (userId) where.userId = userId;
    if (type) where.type = type;

    const [transactions, total] = await Promise.all([
      this.prisma.transaction.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
        include: {
          user: { select: { id: true, username: true, rank: true, role: true } },
        },
      }),
      this.prisma.transaction.count({ where }),
    ]);

    return { transactions, total, page, totalPages: Math.ceil(total / limit) };
  }

  async getAllGameResults(page = 1, limit = 50, userId?: string, gameId?: string) {
    const where: any = {};
    if (userId) where.userId = userId;
    if (gameId) where.gameId = gameId;

    const [results, total] = await Promise.all([
      this.prisma.gameResult.findMany({
        where,
        orderBy: { completedAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
        include: {
          user: { select: { id: true, username: true, rank: true, role: true } },
          game: { select: { id: true, title: true, slug: true } },
        },
      }),
      this.prisma.gameResult.count({ where }),
    ]);

    return { results, total, page, totalPages: Math.ceil(total / limit) };
  }
}