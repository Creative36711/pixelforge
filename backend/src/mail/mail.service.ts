import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { MailerService } from '@nestjs-modules/mailer';
import { JwtService } from '@nestjs/jwt';

@Injectable()
export class MailService {
  constructor(
    private readonly mailerService: MailerService,
    private readonly jwtService: JwtService,
  ) {}

  async sendVerificationEmail(userId: string, email: string, username: string): Promise<void> {
    const token = this.jwtService.sign(
      { sub: userId, email, type: 'email-verification' },
      {
        secret: process.env.JWT_EMAIL_SECRET || 'email-secret',
        expiresIn: '24h',
      },
    );

    const confirmUrl = `${process.env.FRONTEND_URL}/verify-email?token=${token}`;

    try {
      await this.mailerService.sendMail({
        to: email,
        // ✅ Без эмодзи в теме
        subject: 'Подтверждение email - Pixelforge',
        template: 'verify-email',
        context: { username, confirmUrl },
      });
    } catch (err) {
      console.error('Ошибка отправки письма верификации:', err);
      throw new InternalServerErrorException('Не удалось отправить письмо. Попробуйте позже.');
    }
  }

  async sendPasswordResetEmail(userId: string, email: string): Promise<void> {
    const token = this.jwtService.sign(
      { sub: userId, email, type: 'password-reset' },
      {
        secret: process.env.JWT_EMAIL_SECRET || 'email-secret',
        expiresIn: '1h',
      },
    );

    const resetUrl = `${process.env.FRONTEND_URL}/reset-password?token=${token}`;

    try {
      await this.mailerService.sendMail({
        to: email,
        // ✅ Без эмодзи в теме
        subject: 'Сброс пароля - Pixelforge',
        template: 'reset-password',
        context: { email, resetUrl },
      });
    } catch (err) {
      console.error('Ошибка отправки письма сброса пароля:', err);
      throw new InternalServerErrorException('Не удалось отправить письмо. Попробуйте позже.');
    }
  }

  verifyEmailToken(token: string): { sub: string; email: string; type: string } {
    return this.jwtService.verify(token, {
      secret: process.env.JWT_EMAIL_SECRET || 'email-secret',
    });
  }
}