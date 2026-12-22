import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import * as crypto from 'crypto';

const SESSION_TTL_MS   = 2 * 60 * 60 * 1000; // 2 часа
const PLATFORM_SECRET  = process.env.PLATFORM_HMAC_SECRET || 'change-me-in-production';

@Injectable()
export class GameSessionsService {
  constructor(private prisma: PrismaService) {}

  // ─── Создать новую сессию ─────────────────────────────────────────
  async createSession(userId: string, gameSlug: string) {
    // Проверяем что игра существует
    const game = await this.prisma.game.findUnique({
      where: { slug: gameSlug },
    });

    if (!game) {
      throw new NotFoundException(`Игра "${gameSlug}" не найдена`);
    }

    // Чистим просроченные неиспользованные сессии этого пользователя
    await this.prisma.gameSession.deleteMany({
      where: {
        userId,
        gameSlug,
        used: false,
        expiresAt: { lt: new Date() },
      },
    });

    // Генерируем случайный nonce
    const nonce     = crypto.randomBytes(32).toString('hex');
    const expiresAt = new Date(Date.now() + SESSION_TTL_MS);

    // Сохраняем в БД
    await this.prisma.gameSession.create({
      data: {
        userId,
        gameSlug,
        nonce,
        expiresAt,
      },
    });

    // Генерируем производный hmacSecret для этой сессии
    // Мастер-секрет никогда не покидает сервер
    // Клиент получает только производный ключ, привязанный к nonce + userId + gameSlug
    const hmacSecret = crypto
      .createHmac('sha256', PLATFORM_SECRET)
      .update(`${nonce}:${userId}:${gameSlug}`)
      .digest('hex');

    return { nonce, expiresAt, hmacSecret };
  }

  // ─── Проверить подпись и сжечь nonce ─────────────────────────────
  async validateAndConsumeSession(
    userId: string,
    gameSlug: string,
    nonce: string,
    signature: string,
    payloadString: string,
  ): Promise<void> {
    // 1. Ищем сессию
    const session = await this.prisma.gameSession.findUnique({
      where: { nonce },
    });

    if (!session) {
      throw new BadRequestException(
        'Сессия не найдена. Перезагрузите страницу и начните игру заново.',
      );
    }

    // 2. Проверяем владельца
    if (session.userId !== userId) {
      throw new BadRequestException('Сессия принадлежит другому пользователю.');
    }

    // 3. Проверяем игру
    if (session.gameSlug !== gameSlug) {
      throw new BadRequestException('Сессия создана для другой игры.');
    }

    // 4. Проверяем — не использован ли nonce уже
    if (session.used) {
      throw new BadRequestException(
        'Результат уже был засчитан. Нельзя отправить результат дважды за одну сессию.',
      );
    }

    // 5. Проверяем срок жизни
    if (session.expiresAt < new Date()) {
      throw new BadRequestException(
        'Сессия истекла. Перезагрузите страницу и начните игру заново.',
      );
    }

    // 6. Восстанавливаем hmacSecret (тот же алгоритм что при создании)
    const expectedSecret = crypto
      .createHmac('sha256', PLATFORM_SECRET)
      .update(`${nonce}:${userId}:${gameSlug}`)
      .digest('hex');

    // 7. Вычисляем ожидаемую подпись
    const expectedSignature = crypto
      .createHmac('sha256', expectedSecret)
      .update(payloadString)
      .digest('hex');

    // 8. Сравниваем через timingSafeEqual — защита от timing-атак
    const sigBuffer      = Buffer.from(signature.padEnd(64, '0'),         'hex');
    const expectedBuffer = Buffer.from(expectedSignature.padEnd(64, '0'), 'hex');

    let signaturesMatch = false;
    try {
      signaturesMatch = crypto.timingSafeEqual(sigBuffer, expectedBuffer);
    } catch {
      signaturesMatch = false;
    }

    if (!signaturesMatch) {
      throw new BadRequestException(
        'Подпись недействительна. Результат отклонён.',
      );
    }

    // 9. ✅ Всё верно — сжигаем nonce
    await this.prisma.gameSession.update({
      where: { nonce },
      data: { used: true },
    });
  }
}