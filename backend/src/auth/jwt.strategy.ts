import { Injectable, UnauthorizedException, ForbiddenException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(private prisma: PrismaService) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: process.env.JWT_SECRET || 'super-secret',
    });
  }

  async validate(payload: { sub: string; email: string }) {
    const user = await this.prisma.user.findUnique({
      where: { id: payload.sub },
      // ✅ Теперь читаем роль при каждом запросе — не из токена, а из БД
      select: { id: true, email: true, username: true, role: true },
    });

    if (!user) {
      throw new UnauthorizedException();
    }

    // ✅ Проверяем бан при каждом запросе
    // Как только админ поставил BANNED в БД — следующий же запрос пользователя упадёт с 403
    if (user.role === 'BANNED') {
      throw new ForbiddenException('Ваш аккаунт заблокирован. Обратитесь в поддержку.');
    }

    return {
      id: user.id,
      email: user.email,
      username: user.username,
    };
  }
}