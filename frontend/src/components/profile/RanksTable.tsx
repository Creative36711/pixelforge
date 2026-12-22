'use client';

import { useState } from 'react';
import { Zap, Shield, ChevronDown, ChevronUp, Star } from 'lucide-react';
import { RANKS } from '@/lib/ranks';
import { RANK_COLORS } from '@/types';
import { cn } from '@/lib/utils';

// Бонусы по рангам — должны совпадать с backend/src/common/helpers/daily-bonus.helper.ts
const DAILY_BONUS_BY_RANK: Record<string, number> = {
  'Новичок':      2,
  'Игрок':        3,
  'Казуал':       4,
  'Азартный':     5,
  'Скилловый':    6,
  'Знаток':       8,
  'Геймер':       10,
  'Профи':        12,
  'Мастер':       15,
  'Ветеран':      18,
  'Лидер':        22,
  'Гроссмейстер': 26,
  'Эксперт':      30,
  'Спец':         35,
  'Элита':        40,
  'Чемпион':      45,
  'Триумфатор':   50,
  'Титан':        60,
  'Кумир':        70,
  'Легенда':      85,
};

interface RanksTableProps {
  currentRank?: string;
}

export function RanksTable({ currentRank }: RanksTableProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  const currentIndex = RANKS.findIndex(r => r.name === currentRank);

  // Показываем: 2 пройденных + текущий + 3 следующих, если свёрнуто
  const visibleRanks = isExpanded
    ? RANKS
    : RANKS.slice(
        Math.max(0, currentIndex - 2),
        Math.min(RANKS.length, currentIndex + 4),
      );

  return (
    <div className="steam-card p-5 space-y-4">
      {/* Заголовок */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="font-bold text-base flex items-center gap-2">
            <Shield size={18} className="text-pf-accent-light" />
            Ранги и ежедневные бонусы
          </h3>
          <p className="text-xs text-pf-text-muted mt-0.5">
            Чем выше ранг — тем больше Sparks каждый день
          </p>
        </div>

        {/* Premium множитель */}
        <div className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-amber-500/10 border border-amber-500/20 text-xs text-amber-300">
          <Star size={12} />
          <span>Premium ×1.5</span>
        </div>
      </div>

      {/* Таблица */}
      <div className="space-y-1">
        {visibleRanks.map((rank) => {
          const bonus = DAILY_BONUS_BY_RANK[rank.name] ?? 0;
          const monthlyBonus = bonus * 30;
          const rankColor = RANK_COLORS[rank.name] || 'text-gray-400';
          const isCurrent = rank.name === currentRank;
          const isPassed = currentIndex > RANKS.findIndex(r => r.name === rank.name);
          const isLocked = !isCurrent && !isPassed;

          return (
            <div
              key={rank.name}
              className={cn(
                'flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all',
                isCurrent
                  ? 'bg-pf-accent/10 border border-pf-accent/30'
                  : isPassed
                    ? 'opacity-50'
                    : 'hover:bg-pf-surface-light',
              )}
            >
              {/* Индикатор слева */}
              <div className="w-1.5 h-1.5 rounded-full flex-shrink-0 mt-0.5">
                {isCurrent ? (
                  <div className="w-1.5 h-1.5 rounded-full bg-pf-accent animate-pulse" />
                ) : isPassed ? (
                  <div className="w-1.5 h-1.5 rounded-full bg-pf-text-muted/40" />
                ) : (
                  <div className="w-1.5 h-1.5 rounded-full bg-pf-surface-hover" />
                )}
              </div>

              {/* Название ранга */}
              <div className="flex items-center gap-2 flex-1 min-w-0">
                <Shield
                  size={14}
                  className={cn(
                    'flex-shrink-0',
                    isCurrent ? rankColor : isPassed ? 'text-pf-text-muted/40' : rankColor,
                  )}
                />
                <span
                  className={cn(
                    'text-sm font-medium truncate',
                    isCurrent
                      ? rankColor
                      : isPassed
                        ? 'text-pf-text-muted/50'
                        : 'text-pf-text-secondary',
                  )}
                >
                  {rank.name}
                </span>

                {isCurrent && (
                  <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-pf-accent text-white font-bold flex-shrink-0">
                    Вы здесь
                  </span>
                )}
              </div>

              {/* Бонус в день */}
              <div className="flex items-center gap-1 flex-shrink-0">
                <Zap
                  size={12}
                  className={cn(
                    isCurrent ? 'text-pf-spark' : isPassed ? 'text-pf-text-muted/40' : 'text-pf-spark/60',
                  )}
                />
                <span
                  className={cn(
                    'text-sm font-bold tabular-nums',
                    isCurrent
                      ? 'text-pf-spark'
                      : isPassed
                        ? 'text-pf-text-muted/50'
                        : 'text-pf-text-secondary',
                  )}
                >
                  {bonus}
                </span>
                <span className="text-xs text-pf-text-muted">/день</span>
              </div>

              {/* Бонус в месяц */}
              <div
                className={cn(
                  'text-xs tabular-nums flex-shrink-0 w-20 text-right hidden sm:block',
                  isCurrent
                    ? 'text-pf-text-muted'
                    : isPassed
                      ? 'text-pf-text-muted/30'
                      : 'text-pf-text-muted/60',
                )}
              >
                ~{monthlyBonus}/мес
              </div>
            </div>
          );
        })}
      </div>

      {/* Кнопка развернуть/свернуть */}
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full flex items-center justify-center gap-2 py-2 text-xs text-pf-text-muted hover:text-pf-text transition-colors border-t border-pf-border pt-3"
      >
        {isExpanded ? (
          <>
            <ChevronUp size={14} />
            Свернуть
          </>
        ) : (
          <>
            <ChevronDown size={14} />
            Показать все {RANKS.length} рангов
          </>
        )}
      </button>

      {/* Подсказка про Premium */}
      <div className="rounded-lg bg-amber-500/8 border border-amber-500/15 p-3">
        <p className="text-xs text-amber-300/80 leading-relaxed">
          ⭐ Пользователи с{' '}
          <span className="text-amber-300 font-medium">Premium</span>,{' '}
          <span className="text-blue-300 font-medium">Moderator</span> и{' '}
          <span className="text-purple-300 font-medium">Developer</span>{' '}
          получают <span className="text-amber-300 font-bold">×1.5</span> к ежедневному бонусу
        </p>
      </div>
    </div>
  );
}