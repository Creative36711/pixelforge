import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { UsersService } from '../users/users.service';
import { GameSessionsService } from '../game-sessions/game-sessions.service';
import { SubmitResultDto } from './dto/submit-result.dto';

// Серверные ограничения — даже при валидной подписи
const MAX_RATING_PER_SUBMIT  = 2000;
const MIN_PLAY_TIME_SECONDS  = 5;

@Injectable()
export class GameResultsService {
  constructor(
    private prisma: PrismaService,
    private usersService: UsersService,
    private gameSessionsService: GameSessionsService,
  ) {}

  async submitResult(userId: string, dto: SubmitResultDto) {
    // ─── 1. Hard limits — первый рубеж ──────────────────────────────
    if (dto.ratingChange > MAX_RATING_PER_SUBMIT) {
      throw new BadRequestException(
        `ratingChange не может превышать ${MAX_RATING_PER_SUBMIT}`,
      );
    }

    if (dto.ratingChange < 0) {
      throw new BadRequestException('ratingChange не может быть отрицательным');
    }

    if (dto.playTimeSeconds < MIN_PLAY_TIME_SECONDS) {
      throw new BadRequestException(
        `Слишком маленькое время прохождения: ${dto.playTimeSeconds}с. Минимум ${MIN_PLAY_TIME_SECONDS}с.`,
      );
    }

    // ─── 2. Собираем строку которую клиент подписывал ────────────────
    // Порядок полей строго совпадает с клиентским шаблоном
    const payloadString = [
      dto.gameSlug,
      dto.completionPercent,
      dto.ratingChange,
      dto.sparksChange,
      dto.playTimeSeconds,
      dto.nonce,
    ].join(':');

    // ─── 3. Проверяем nonce + подпись — второй рубеж ────────────────
    await this.gameSessionsService.validateAndConsumeSession(
      userId,
      dto.gameSlug,
      dto.nonce,
      dto.signature,
      payloadString,
    );

    // ─── 4. Находим игру ─────────────────────────────────────────────
    const game = await this.prisma.game.findUnique({
      where: { slug: dto.gameSlug },
    });

    if (!game) {
      throw new NotFoundException('Игра не найдена');
    }

    // ─── 5. Сохраняем результат ──────────────────────────────────────
    const result = await this.prisma.gameResult.create({
      data: {
        userId,
        gameId: game.id,
        completionPercent: dto.completionPercent,
        bonusRating:       dto.ratingChange,
        sparksEarned:      dto.sparksChange,
        playTimeSeconds:   dto.playTimeSeconds,
      },
    });

    // ─── 6. Начисляем рейтинг и спарки ──────────────────────────────
    await this.usersService.addSparks(userId, dto.sparksChange);
    await this.usersService.addRating(userId, dto.ratingChange);

    // ─── 7. Счётчик прохождений ──────────────────────────────────────
    await this.prisma.game.update({
      where: { id: game.id },
      data: { totalPlays: { increment: 1 } },
    });

    // ─── 8. Транзакция в историю ─────────────────────────────────────
    if (dto.sparksChange !== 0) {
      await this.prisma.transaction.create({
        data: {
          userId,
          type: 'GAME_REWARD',
          amount: dto.sparksChange,
          description:
            dto.sparksChange > 0
              ? `Победа в "${game.title}" (+${dto.sparksChange} Sparks)`
              : `Поражение в "${game.title}" (${dto.sparksChange} Sparks)`,
        },
      });
    }

    // ─── 9. Возвращаем актуальные данные пользователя ────────────────
    const updatedUser = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { sparks: true, rating: true, rank: true },
    });

    if (!updatedUser) {
      throw new NotFoundException('Пользователь не найден');
    }

    return {
      success:         true,
      gameResult:      result,
      sparksChange:    dto.sparksChange,
      ratingChange:    dto.ratingChange,
      newSparksBalance: updatedUser.sparks,
      newRating:       updatedUser.rating,
      newRank:         updatedUser.rank,
    };
  }

  async getPlayerBalance(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { sparks: true, rating: true, rank: true, username: true },
    });

    if (!user) throw new NotFoundException('Пользователь не найден');
    return user;
  }

  async getUserHistory(userId: string) {
    return this.prisma.gameResult.findMany({
      where: { userId },
      include: {
        game: {
          select: { title: true, slug: true, coverUrl: true },
        },
      },
      orderBy: { completedAt: 'desc' },
    });
  }
}