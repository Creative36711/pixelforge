// backend/src/common/helpers/rank.helper.ts

export interface RankInfo {
  name: string;
  minRating: number;
}

export const RANKS: RankInfo[] = [
  { name: 'Новичок',      minRating: 0 },         // 0 мин
  { name: 'Игрок',        minRating: 150 },       // ~20-30 минут (прошел первую игру)
  { name: 'Казуал',       minRating: 500 },       // ~1-1.5 часа игры
  { name: 'Азартный',     minRating: 1000 },      // ~2-3 часа 
  { name: 'Скилловый',    minRating: 1800 },      // ~5 часов (Конец первого-второго дня)
  
  { name: 'Знаток',       minRating: 3000 },      // ~8 часов
  { name: 'Геймер',       minRating: 4500 },      // ~12 часов
  { name: 'Профи',        minRating: 6500 },      // ~18 часов
  { name: 'Мастер',       minRating: 9000 },      // ~25 часов
  { name: 'Ветеран',      minRating: 12500 },     // ~35 часов (Отличный мидгейм)
  
  { name: 'Лидер',        minRating: 17000 },     // ~50 часов
  { name: 'Гроссмейстер', minRating: 23000 },     // ~65 часов
  { name: 'Эксперт',      minRating: 31000 },     // ~90 часов
  { name: 'Спец',         minRating: 41000 },     // ~120 часов
  { name: 'Элита',        minRating: 54000 },     // ~150 часов (Переход в хардкор)
  
  { name: 'Чемпион',      minRating: 70000 },     // ~200 часов
  { name: 'Триумфатор',   minRating: 90000 },     // ~260 часов
  { name: 'Титан',        minRating: 115000 },    // ~330 часов
  { name: 'Кумир',        minRating: 145000 },    // ~420 часов
  { name: 'Легенда',      minRating: 180000 },    // ~500+ часов (Абсолютный топ платформы)
];

export function getRankByRating(rating: number): string {
  let rank = RANKS[0].name;
  for (const r of RANKS) {
    if (rating >= r.minRating) {
      rank = r.name;
    }
  }
  return rank;
}

export function getNextRank(
  currentRating: number,
): { name: string; requiredRating: number; remaining: number } | null {
  for (const r of RANKS) {
    if (currentRating < r.minRating) {
      return {
        name: r.name,
        requiredRating: r.minRating,
        remaining: r.minRating - currentRating,
      };
    }
  }
  return null;
}