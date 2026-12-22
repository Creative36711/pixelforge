import { Injectable, CanActivate, ExecutionContext, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { isAdmin, canAccessPanel, isBanned } from '../../common/helpers/roles.helper';
import { UserRole } from '@prisma/client';

@Injectable()
export class AdminGuard implements CanActivate {
  constructor(private prisma: PrismaService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const userId = request.user?.id;

    if (!userId) throw new ForbiddenException('Не авторизован');

    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { role: true },
    });

    if (!user || !isAdmin(user.role)) {
      throw new ForbiddenException('Доступ только для разработчиков');
    }

    return true;
  }
}

@Injectable()
export class ModeratorGuard implements CanActivate {
  constructor(private prisma: PrismaService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const userId = request.user?.id;

    if (!userId) throw new ForbiddenException('Не авторизован');

    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { role: true },
    });

    if (!user) throw new ForbiddenException('Пользователь не найден');

    const allowed: UserRole[] = [UserRole.MODERATOR, UserRole.DEVELOPER];
    if (!allowed.includes(user.role)) {
      throw new ForbiddenException('Недостаточно прав');
    }

    return true;
  }
}

// Гард для панели управления (модератор + разработчик)
@Injectable()
export class PanelGuard implements CanActivate {
  constructor(private prisma: PrismaService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const userId = request.user?.id;

    if (!userId) throw new ForbiddenException('Не авторизован');

    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { role: true },
    });

    if (!user || !canAccessPanel(user.role)) {
      throw new ForbiddenException('Доступ запрещён');
    }

    return true;
  }
}

// Гард блокировки — не пускает забаненных
@Injectable()
export class BannedGuard implements CanActivate {
  constructor(private prisma: PrismaService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const userId = request.user?.id;

    if (!userId) return true;

    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { role: true },
    });

    if (user && isBanned(user.role)) {
      throw new ForbiddenException('Ваш аккаунт заблокирован');
    }

    return true;
  }
}