// backend/src/common/helpers/daily-bonus.helper.ts

import { UserRole } from '@prisma/client';

export const DAILY_BONUS_BY_RANK: Record<string, number> = {
  'Новичок':      2,    // 60/мес. Не хватает даже на 1 игру (мотивирует играть и апать ранг)
  'Игрок':        3,    // 90/мес. Хватит на 1 самую дешевую игру со скидкой
  'Казуал':       4,    // 120/мес. Хватит на 1 стандартную игру (99 монет)
  'Азартный':     5,    // 150/мес.
  'Скилловый':    6,    // 180/мес. (Игрок провел на сайте 5 часов, он заслужил 1-2 игры в месяц)
  'Знаток':       8,    
  'Геймер':       10,   // 300/мес. (Хватит на 2-3 игры)
  'Профи':        12,   
  'Мастер':       15,   // 450/мес.
  'Ветеран':      18,   
  'Лидер':        22,   
  'Гроссмейстер': 26,   
  'Эксперт':      30,   // 900/мес.
  'Спец':         35,   
  'Элита':        40,   // 1200/мес.
  'Чемпион':      45,   
  'Триумфатор':   50,   // 1500/мес.
  'Титан':        60,   
  'Кумир':        70,   
  'Легенда':      85,   // 2550/мес. (Король сайта, открывает всё что хочет, может дарить друзьям)
};

// Роли которые получают x1.5 бонус
const BONUS_MULTIPLIER_ROLES: UserRole[] = [
  UserRole.PREMIUM,
  UserRole.MODERATOR,
  UserRole.DEVELOPER,
];

export function getDailyBonusAmount(rank: string, role?: UserRole): number {
  const base = DAILY_BONUS_BY_RANK[rank] ?? 10;
  if (role && BONUS_MULTIPLIER_ROLES.includes(role)) {
    return Math.round(base * 1.5);
  }
  return base;
}

export function canClaimDailyBonus(lastDailyBonus: Date | null): boolean {
  if (!lastDailyBonus) return true;

  const now = new Date();
  const last = new Date(lastDailyBonus);

  const nowDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const lastDate = new Date(last.getFullYear(), last.getMonth(), last.getDate());

  return nowDate.getTime() > lastDate.getTime();
}

export function getNextBonusTime(lastDailyBonus: Date | null): Date | null {
  if (!lastDailyBonus) return null;
  const next = new Date(lastDailyBonus);
  next.setDate(next.getDate() + 1);
  next.setHours(0, 0, 0, 0);
  return next;
}