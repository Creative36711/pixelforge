import {
  Injectable,
  UnauthorizedException,
  ConflictException,
  ForbiddenException,
  BadRequestException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../prisma/prisma.service';
import { MailService } from '../mail/mail.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { ForgotPasswordDto } from './dto/forgot-password.dto';
import { ResetPasswordDto } from './dto/reset-password.dto';

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private jwtService: JwtService,
    private mailService: MailService,
  ) {}

  // ─── Регистрация ─────────────────────────────────────────

  async register(dto: RegisterDto) {
    const existingUser = await this.prisma.user.findFirst({
      where: {
        OR: [{ email: dto.email }, { username: dto.username }],
      },
    });

    if (existingUser) {
      throw new ConflictException('Email или имя пользователя уже заняты');
    }

    const passwordHash = await bcrypt.hash(dto.password, 10);

    const user = await this.prisma.user.create({
      data: {
        email: dto.email,
        username: dto.username,
        passwordHash,
        isEmailVerified: false,
      },
    });

    // Отправляем письмо подтверждения (не блокируем регистрацию при ошибке отправки)
    try {
      await this.mailService.sendVerificationEmail(user.id, user.email, user.username);
    } catch (err) {
      console.error('Не удалось отправить письмо верификации:', err);
    }

    return {
      message: 'Аккаунт создан! Проверьте почту и подтвердите email для входа.',
    };
  }

  // ─── Вход ────────────────────────────────────────────────

  async login(dto: LoginDto) {
    const user = await this.prisma.user.findUnique({
      where: { email: dto.email },
    });

    if (!user) {
      throw new UnauthorizedException('Неверный email или пароль');
    }

    const isPasswordValid = await bcrypt.compare(dto.password, user.passwordHash);

    if (!isPasswordValid) {
      throw new UnauthorizedException('Неверный email или пароль');
    }

    if (user.role === 'BANNED') {
      throw new ForbiddenException('Ваш аккаунт заблокирован. Обратитесь в поддержку.');
    }

    // ✅ Проверяем подтверждение email
    if (!user.isEmailVerified) {
      throw new ForbiddenException({
        statusCode: 403,
        error: 'EMAIL_NOT_VERIFIED',
        message: 'Пожалуйста, подтвердите email перед входом. Проверьте почту.',
      });
    }

    const tokens = this.generateTokens(user.id, user.email);

    return {
      user: {
        id: user.id,
        email: user.email,
        username: user.username,
        sparks: user.sparks,
        rating: user.rating,
        rank: user.rank,
        isPremium: user.isPremium,
        avatarUrl: user.avatarUrl,
        role: user.role,
      },
      ...tokens,
    };
  }

  // ─── Обновление токена ───────────────────────────────────

  async refreshToken(refreshToken: string) {
    try {
      const payload = this.jwtService.verify(refreshToken, {
        secret: process.env.JWT_REFRESH_SECRET || 'super-refresh-secret',
      });

      const user = await this.prisma.user.findUnique({ where: { id: payload.sub } });

      if (!user) throw new UnauthorizedException();
      if (user.role === 'BANNED') throw new ForbiddenException('Аккаунт заблокирован');

      return this.generateTokens(user.id, user.email);
    } catch {
      throw new UnauthorizedException('Невалидный refresh token');
    }
  }

  // ─── Повторная отправка письма верификации ───────────────

  async resendVerification(email: string) {
    const user = await this.prisma.user.findUnique({ where: { email } });

    // Не раскрываем, существует ли аккаунт
    if (!user) {
      return { message: 'Если аккаунт существует, письмо отправлено.' };
    }

    if (user.isEmailVerified) {
      throw new BadRequestException('Email уже подтверждён.');
    }

    await this.mailService.sendVerificationEmail(user.id, user.email, user.username);

    return { message: 'Письмо с подтверждением отправлено повторно.' };
  }

  // ─── Подтверждение email по токену ──────────────────────

  async verifyEmail(token: string) {
    let payload: any;

    try {
      payload = this.mailService.verifyEmailToken(token);
    } catch {
      throw new BadRequestException('Ссылка недействительна или истекла. Запросите новое письмо.');
    }

    if (payload.type !== 'email-verification') {
      throw new BadRequestException('Неверный тип токена.');
    }

    const user = await this.prisma.user.findUnique({ where: { id: payload.sub } });

    if (!user) {
      throw new BadRequestException('Пользователь не найден.');
    }

    if (user.isEmailVerified) {
      return { message: 'Email уже подтверждён. Можете войти.' };
    }

    await this.prisma.user.update({
      where: { id: user.id },
      data: { isEmailVerified: true },
    });

    return { message: 'Email успешно подтверждён! Теперь вы можете войти.' };
  }

  // ─── Запрос сброса пароля ────────────────────────────────

  async forgotPassword(dto: ForgotPasswordDto) {
    const user = await this.prisma.user.findUnique({ where: { email: dto.email } });

    // Всегда возвращаем одинаковый ответ (защита от перебора)
    if (user && user.isEmailVerified) {
      try {
        await this.mailService.sendPasswordResetEmail(user.id, user.email);
      } catch (err) {
        console.error('Не удалось отправить письмо сброса пароля:', err);
      }
    }

    return {
      message: 'Если аккаунт с таким email существует, письмо для сброса пароля отправлено.',
    };
  }

  // ─── Сброс пароля ────────────────────────────────────────

  async resetPassword(dto: ResetPasswordDto) {
    let payload: any;

    try {
      payload = this.mailService.verifyEmailToken(dto.token);
    } catch {
      throw new BadRequestException('Ссылка недействительна или истекла. Запросите новый сброс пароля.');
    }

    if (payload.type !== 'password-reset') {
      throw new BadRequestException('Неверный тип токена.');
    }

    const user = await this.prisma.user.findUnique({ where: { id: payload.sub } });

    if (!user) {
      throw new BadRequestException('Пользователь не найден.');
    }

    const newHash = await bcrypt.hash(dto.newPassword, 10);

    await this.prisma.user.update({
      where: { id: user.id },
      data: { passwordHash: newHash },
    });

    return { message: 'Пароль успешно изменён! Теперь вы можете войти.' };
  }

  // ─── Вспомогательный метод ───────────────────────────────

  private generateTokens(userId: string, email: string) {
    const payload = { sub: userId, email };

    return {
      accessToken: this.jwtService.sign(payload, { expiresIn: '2h' }),
      refreshToken: this.jwtService.sign(payload, {
        secret: process.env.JWT_REFRESH_SECRET || 'super-refresh-secret',
        expiresIn: '7d',
      }),
    };
  }
}