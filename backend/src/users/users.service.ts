import {
  Injectable, NotFoundException, BadRequestException,
  ConflictException, ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { getRankByRating, getNextRank } from '../common/helpers/rank.helper';
import {
  getDailyBonusAmount, canClaimDailyBonus, getNextBonusTime,
} from '../common/helpers/daily-bonus.helper';
import { DiscordService } from '../discord/discord.service';
import * as bcrypt from 'bcrypt';

@Injectable()
export class UsersService {
  constructor(
    private prisma: PrismaService,
    private discordService: DiscordService,
  ) {}

  async getProfile(userId: string) {
    let user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true, email: true, username: true, avatarUrl: true,
        sparks: true, rating: true, rank: true, role: true,
        isPremium: true, premiumUntil: true, lastDailyBonus: true, createdAt: true,
        discordId: true, discordUsername: true, discordAvatar: true,
        _count: { select: { gameResults: true, reviews: true, library: true } },
      },
    });

    if (!user) throw new NotFoundException('User not found');

    // ✅ Авто-снятие Premium если срок истёк
    if (
      user.role === 'PREMIUM' &&
      user.premiumUntil &&
      new Date(user.premiumUntil) < new Date()
    ) {
      await this.prisma.user.update({
        where: { id: userId },
        data: {
          role: 'USER',
          isPremium: false,
        },
      });
      // Обновляем локальный объект
      user = { ...user, role: 'USER' as any, isPremium: false };
    }

    const nextRank = getNextRank(user.rating);
    const dailyBonusAmount = getDailyBonusAmount(user.rank, user.role);
    const canClaim = canClaimDailyBonus(user.lastDailyBonus);
    const nextBonusTime = getNextBonusTime(user.lastDailyBonus);

    return {
      ...user,
      nextRank,
      gamesCompleted: user._count.gameResults,
      reviewsCount: user._count.reviews,
      librarySize: user._count.library,
      dailyBonus: { amount: dailyBonusAmount, canClaim, nextBonusTime },
    };
  }

  async updateProfile(userId: string, dto: { username?: string; email?: string }) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new NotFoundException('User not found');

    if (dto.username && dto.username !== user.username) {
      const exists = await this.prisma.user.findUnique({ where: { username: dto.username } });
      if (exists) throw new ConflictException('Имя пользователя уже занято');
    }

    if (dto.email && dto.email !== user.email) {
      const exists = await this.prisma.user.findUnique({ where: { email: dto.email } });
      if (exists) throw new ConflictException('Email уже используется');
    }

    return this.prisma.user.update({
      where: { id: userId },
      data: dto,
      select: { id: true, email: true, username: true, avatarUrl: true },
    });
  }

  async changePassword(userId: string, dto: { currentPassword: string; newPassword: string }) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new NotFoundException('User not found');

    const isValid = await bcrypt.compare(dto.currentPassword, user.passwordHash);
    if (!isValid) throw new BadRequestException('Неверный текущий пароль');

    if (dto.newPassword.length < 6) {
      throw new BadRequestException('Новый пароль должен быть не менее 6 символов');
    }

    const newHash = await bcrypt.hash(dto.newPassword, 10);
    await this.prisma.user.update({
      where: { id: userId },
      data: { passwordHash: newHash },
    });

    return { success: true, message: 'Пароль успешно изменён' };
  }

  async deleteAccount(userId: string, dto: { password: string }) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new NotFoundException('User not found');

    const isValid = await bcrypt.compare(dto.password, user.passwordHash);
    if (!isValid) throw new BadRequestException('Неверный пароль');

    await this.prisma.user.delete({ where: { id: userId } });
    return { success: true, message: 'Аккаунт удалён' };
  }

  async claimDailyBonus(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true, rank: true, role: true, sparks: true,
        lastDailyBonus: true, discordId: true,
        isPremium: true, premiumUntil: true,
      },
    });

    if (!user) throw new NotFoundException('User not found');

    // ✅ Авто-снятие Premium при получении бонуса (если истёк)
    let currentRole = user.role;
    if (
      user.role === 'PREMIUM' &&
      user.premiumUntil &&
      new Date(user.premiumUntil) < new Date()
    ) {
      await this.prisma.user.update({
        where: { id: userId },
        data: { role: 'USER', isPremium: false },
      });
      currentRole = 'USER';
    }

    // ✅ Проверяем привязанный Discord
    if (!user.discordId) {
      throw new ForbiddenException({
        statusCode: 403,
        error: 'DISCORD_NOT_CONNECTED',
        message: 'Для получения бонуса необходимо привязать Discord аккаунт.',
      });
    }

    // ✅ Проверяем нахождение на Discord сервере
    const isInGuild = await this.discordService.isUserInGuild(user.discordId);
    if (!isInGuild) {
      throw new ForbiddenException({
        statusCode: 403,
        error: 'DISCORD_NOT_IN_GUILD',
        message: 'Для получения бонуса необходимо находиться на нашем Discord сервере.',
      });
    }

    if (!canClaimDailyBonus(user.lastDailyBonus)) {
      const nextTime = getNextBonusTime(user.lastDailyBonus);
      throw new BadRequestException({
        message: 'Бонус уже получен сегодня',
        nextBonusTime: nextTime,
      });
    }

    const bonusAmount = getDailyBonusAmount(user.rank, currentRole);

    await this.prisma.$transaction([
      this.prisma.user.update({
        where: { id: userId },
        data: { sparks: { increment: bonusAmount }, lastDailyBonus: new Date() },
      }),
      this.prisma.transaction.create({
        data: {
          userId,
          type: 'GAME_REWARD',
          amount: bonusAmount,
          description: `Ежедневный бонус (${user.rank})`,
        },
      }),
    ]);

    // ✅ Синхронизируем ранг в Discord асинхронно (не блокируем ответ)
    this.discordService.syncRankRole(user.discordId, user.rank).catch((err) => {
      console.error('Ошибка синхронизации Discord роли:', err);
    });

    const updatedUser = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { sparks: true },
    });

    return {
      success: true,
      bonusAmount,
      newBalance: updatedUser?.sparks ?? 0,
      message: `Получено ${bonusAmount} Sparks!`,
    };
  }

  async addSparks(userId: string, amount: number) {
    if (amount >= 0) {
      return this.prisma.user.update({
        where: { id: userId },
        data: { sparks: { increment: amount } },
      });
    } else {
      const user = await this.prisma.user.findUnique({
        where: { id: userId },
        select: { sparks: true },
      });
      if (!user) return;
      const newSparks = Math.max(0, user.sparks + amount);
      return this.prisma.user.update({ where: { id: userId }, data: { sparks: newSparks } });
    }
  }

  async addRating(userId: string, amount: number) {
    // Получаем старый ранг ДО обновления
    const userBefore = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { rank: true, discordId: true, discordUsername: true },
    });

    const user = await this.prisma.user.update({
      where: { id: userId },
      data: { rating: { increment: amount } },
    });

    const newRank = getRankByRating(user.rating);

    if (newRank !== user.rank) {
      await this.prisma.user.update({ where: { id: userId }, data: { rank: newRank } });

      // ✅ Синхронизируем роль в Discord
      if (userBefore?.discordId) {
        const oldRank = userBefore.rank;
        const discordId = userBefore.discordId;
        const discordUsername = userBefore.discordUsername || user.username || 'Игрок';

        // Синхронизируем роль
        this.discordService.syncRankRole(discordId, newRank).catch((err) => {
          console.error('Ошибка синхронизации Discord роли при смене ранга:', err);
        });

        // ✅ Отправляем уведомление в общий чат
        this.discordService.sendRankUpMessage(
          discordId,
          discordUsername,
          oldRank,
          newRank,
        ).catch((err) => {
          console.error('Ошибка отправки уведомления о ранге:', err);
        });
      }
    }

    return user;
  }

  async getLeaderboard(limit = 50) {
    return this.prisma.user.findMany({
      where: { role: { not: 'BANNED' } },
      orderBy: { rating: 'desc' },
      take: limit,
      select: {
        id: true, username: true, avatarUrl: true,
        rating: true, rank: true, role: true,
      },
    });
  }
}