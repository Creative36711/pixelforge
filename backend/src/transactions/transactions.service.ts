import {
  Injectable, BadRequestException, NotFoundException, ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { TransferSparksDto } from './dto/transfer-sparks.dto';
import { RANKS } from '../common/helpers/rank.helper';
import { hasFullAccess, canTransferByRole } from '../common/helpers/roles.helper';

const MIN_RANK_INDEX_TO_TRANSFER = 9;
const RENTAL_DAYS = 30;

// Роли с доступом к раннему доступу
const EARLY_ACCESS_ROLES = ['PREMIUM', 'TESTER', 'MODERATOR', 'DEVELOPER'];

@Injectable()
export class TransactionsService {
  constructor(private prisma: PrismaService) {}

  async getUserTransactions(userId: string, page = 1, limit = 20) {
    const [transactions, total] = await Promise.all([
      this.prisma.transaction.findMany({
        where: { userId },
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      this.prisma.transaction.count({ where: { userId } }),
    ]);

    return { transactions, total, page };
  }

  async transferSparks(fromUserId: string, dto: TransferSparksDto) {
    const fromUser = await this.prisma.user.findUnique({ where: { id: fromUserId } });
    if (!fromUser) throw new NotFoundException('Пользователь не найден');

    const hasRoleAccess = canTransferByRole(fromUser.role);
    const senderRankIndex = RANKS.findIndex(r => r.name === fromUser.rank);
    const hasRankAccess = senderRankIndex >= MIN_RANK_INDEX_TO_TRANSFER;

    if (!hasRoleAccess && !hasRankAccess) {
      const requiredRank = RANKS[MIN_RANK_INDEX_TO_TRANSFER].name;
      throw new ForbiddenException(
        `Перевод Sparks доступен с ранга "${requiredRank}" или при наличии Premium/Tester/Moderator/Developer роли`,
      );
    }

    const toUser = await this.prisma.user.findUnique({ where: { username: dto.toUsername } });
    if (!toUser) throw new NotFoundException(`Игрок "${dto.toUsername}" не найден`);

    if (fromUser.id === toUser.id) {
      throw new BadRequestException('Нельзя переводить Sparks самому себе');
    }

    if (fromUser.sparks < dto.amount) {
      throw new BadRequestException(
        `Недостаточно Sparks. У вас: ${fromUser.sparks}, требуется: ${dto.amount}`,
      );
    }

    await this.prisma.$transaction([
      this.prisma.user.update({
        where: { id: fromUserId },
        data: { sparks: { decrement: dto.amount } },
      }),
      this.prisma.user.update({
        where: { id: toUser.id },
        data: { sparks: { increment: dto.amount } },
      }),
      this.prisma.transaction.create({
        data: {
          userId: fromUserId,
          type: 'SPARKS_TRANSFER',
          amount: -dto.amount,
          description: `Перевод ${dto.amount} Sparks → ${toUser.username}`,
        },
      }),
      this.prisma.transaction.create({
        data: {
          userId: toUser.id,
          type: 'SPARKS_TRANSFER',
          amount: dto.amount,
          description: `Получено ${dto.amount} Sparks от ${fromUser.username}`,
        },
      }),
    ]);

    return {
      success: true,
      message: `Переведено ${dto.amount} Sparks игроку ${toUser.username}`,
      newBalance: fromUser.sparks - dto.amount,
    };
  }

  async purchaseGame(userId: string, gameSlug: string) {
    const game = await this.prisma.game.findUnique({ where: { slug: gameSlug } });
    if (!game) throw new NotFoundException('Игра не найдена');

    // ✅ Деактивированная игра (не ранний доступ) — недоступна
    if (!game.isActive && !game.isEarlyAccess) {
      throw new ForbiddenException('Игра недоступна');
    }

    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new NotFoundException('Пользователь не найден');

    // ✅ Ранний доступ — только привилегированные роли могут добавить/купить
    if (game.isEarlyAccess && !EARLY_ACCESS_ROLES.includes(user.role)) {
      throw new ForbiddenException({
        statusCode: 403,
        error: 'EARLY_ACCESS_RESTRICTED',
        message: 'Эта игра находится в раннем доступе. Доступно только для Premium, Tester, Moderator и Developer.',
      });
    }

    // Бесплатная или есть полный доступ — добавляем без срока
    if (game.isFree || hasFullAccess(user.role, user.isPremium)) {
      return this.addToLibrary(userId, game.id, true, null);
    }

    // Проверяем существующую запись
    const existing = await this.prisma.userGame.findUnique({
      where: { userId_gameId: { userId, gameId: game.id } },
    });

    if (existing) {
      const baseDate = existing.expiresAt && existing.expiresAt > new Date()
        ? existing.expiresAt
        : new Date();
      const newExpiry = new Date(baseDate);
      newExpiry.setDate(newExpiry.getDate() + RENTAL_DAYS);

      if (user.sparks < game.price) {
        throw new BadRequestException(
          `Недостаточно Sparks. Необходимо ${game.price}, у вас ${user.sparks}`,
        );
      }

      await this.prisma.$transaction([
        this.prisma.user.update({
          where: { id: userId },
          data: { sparks: { decrement: game.price } },
        }),
        this.prisma.userGame.update({
          where: { userId_gameId: { userId, gameId: game.id } },
          data: { expiresAt: newExpiry, isTemporary: false },
        }),
        this.prisma.transaction.create({
          data: {
            userId,
            type: 'GAME_PURCHASE',
            amount: -game.price,
            description: `Продление аренды "${game.title}" на 30 дней`,
          },
        }),
      ]);

      return {
        success: true,
        message: `Аренда "${game.title}" продлена до ${newExpiry.toLocaleDateString('ru-RU')}`,
        expiresAt: newExpiry,
      };
    }

    // Новая покупка
    if (user.sparks < game.price) {
      throw new BadRequestException(
        `Недостаточно Sparks. Необходимо ${game.price}, у вас ${user.sparks}`,
      );
    }

    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + RENTAL_DAYS);

    await this.prisma.$transaction([
      this.prisma.user.update({
        where: { id: userId },
        data: { sparks: { decrement: game.price } },
      }),
      this.prisma.userGame.create({
        data: { userId, gameId: game.id, isTemporary: false, expiresAt },
      }),
      this.prisma.transaction.create({
        data: {
          userId,
          type: 'GAME_PURCHASE',
          amount: -game.price,
          description: `Аренда "${game.title}" на 30 дней`,
        },
      }),
    ]);

    return {
      success: true,
      message: `Игра "${game.title}" арендована на 30 дней`,
      expiresAt,
    };
  }

  private async addToLibrary(userId: string, gameId: string, permanent: boolean, expiresAt: Date | null) {
    const existing = await this.prisma.userGame.findUnique({
      where: { userId_gameId: { userId, gameId } },
    });

    if (existing) {
      if (!existing.expiresAt) return { success: true, message: 'Уже в библиотеке' };
      await this.prisma.userGame.update({
        where: { userId_gameId: { userId, gameId } },
        data: { expiresAt: null, isTemporary: !permanent },
      });
      return { success: true, message: 'Добавлено в библиотеку' };
    }

    await this.prisma.userGame.create({
      data: { userId, gameId, isTemporary: !permanent, expiresAt },
    });

    return { success: true, message: 'Добавлено в библиотеку' };
  }

  async getUserLibrary(userId: string) {
    const now = new Date();
    return this.prisma.userGame.findMany({
      where: {
        userId,
        OR: [
          { expiresAt: null },
          { expiresAt: { gt: now } },
        ],
      },
      include: { game: true },
      orderBy: { purchasedAt: 'desc' },
    });
  }

  async cleanExpiredRentals() {
    const result = await this.prisma.userGame.deleteMany({
      where: {
        expiresAt: { lt: new Date() },
        isTemporary: false,
      },
    });
    return { deleted: result.count };
  }
}