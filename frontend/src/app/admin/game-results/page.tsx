'use client';

import { useEffect, useState } from 'react';
import { adminAPI } from '@/lib/api';
import { Button } from '@/components/ui/Button';
import { RankBadge } from '@/components/profile/RankBadge';
import { Gamepad2, Clock, Zap, Trophy } from 'lucide-react';
import { formatDate, formatPlayTime, formatSparks } from '@/lib/utils';

interface AdminGameResult {
  id: string;
  completionPercent: number;
  bonusRating: number;
  sparksEarned: number;
  playTimeSeconds: number;
  completedAt: string;
  user: { id: string; username: string; rank: string; role: string };
  game: { id: string; title: string; slug: string };
}

export default function AdminGameResultsPage() {
  const [results, setResults] = useState<AdminGameResult[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => { loadResults(); }, [page]);

  const loadResults = async () => {
    setIsLoading(true);
    try {
      const { data } = await adminAPI.getAllGameResults({ page, limit: 50 });
      setResults(data.results);
      setTotal(data.total);
    } finally {
      setIsLoading(false);
    }
  };

  const totalPages = Math.ceil(total / 50);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-black flex items-center gap-3">
          <Gamepad2 size={28} className="text-pf-accent-light" />
          История прохождений
        </h1>
        <p className="text-pf-text-muted mt-1">Всего записей: {total}</p>
      </div>

      {isLoading ? (
        <div className="space-y-2">
          {Array.from({ length: 10 }).map((_, i) => (
            <div key={i} className="steam-card p-4 h-16 animate-pulse" />
          ))}
        </div>
      ) : results.length === 0 ? (
        <div className="steam-card p-12 text-center text-pf-text-muted">
          Прохождений пока нет
        </div>
      ) : (
        <div className="space-y-2">
          {results.map((r) => (
            <div key={r.id} className="steam-card p-4 flex items-center gap-4">
              {/* Игра */}
              <div className="w-44 flex-shrink-0">
                <p className="text-sm font-medium truncate text-pf-accent-light">{r.game.title}</p>
                <p className="text-xs text-pf-text-muted">{r.game.slug}</p>
              </div>

              {/* Игрок */}
              <div className="w-36 flex-shrink-0">
                <p className="text-sm font-medium truncate">{r.user.username}</p>
                <RankBadge rank={r.user.rank} size="sm" showIcon={false} />
              </div>

              {/* Прохождение % */}
              <div className="w-20 flex-shrink-0">
                <div className="h-1.5 bg-pf-darker rounded-full overflow-hidden mb-1">
                  <div
                    className="h-full bg-pf-accent rounded-full"
                    style={{ width: `${r.completionPercent}%` }}
                  />
                </div>
                <p className="text-xs text-pf-text-muted">{Math.round(r.completionPercent)}%</p>
              </div>

              {/* Sparks */}
              <div className="flex items-center gap-1 w-20 flex-shrink-0">
                <Zap size={12} className={r.sparksEarned >= 0 ? 'text-pf-positive' : 'text-pf-negative'} />
                <span className={`text-sm font-bold ${r.sparksEarned >= 0 ? 'text-pf-positive' : 'text-pf-negative'}`}>
                  {r.sparksEarned > 0 ? '+' : ''}{formatSparks(r.sparksEarned)}
                </span>
              </div>

              {/* Рейтинг */}
              <div className="flex items-center gap-1 w-20 flex-shrink-0">
                <Trophy size={12} className={r.bonusRating >= 0 ? 'text-yellow-400' : 'text-red-400'} />
                <span className={`text-sm font-bold ${r.bonusRating >= 0 ? 'text-yellow-400' : 'text-red-400'}`}>
                  {r.bonusRating > 0 ? '+' : ''}{r.bonusRating}
                </span>
              </div>

              {/* Время */}
              <div className="flex items-center gap-1 flex-shrink-0">
                <Clock size={12} className="text-pf-text-muted" />
                <span className="text-xs text-pf-text-muted">{formatPlayTime(r.playTimeSeconds)}</span>
              </div>

              {/* Дата */}
              <span className="text-xs text-pf-text-muted flex-shrink-0 hidden lg:block ml-auto">
                {formatDate(r.completedAt)}
              </span>
            </div>
          ))}
        </div>
      )}

      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-3">
          <Button variant="secondary" size="sm" disabled={page <= 1} onClick={() => setPage(p => p - 1)}>
            Назад
          </Button>
          <span className="text-sm text-pf-text-muted">{page} / {totalPages}</span>
          <Button variant="secondary" size="sm" disabled={page >= totalPages} onClick={() => setPage(p => p + 1)}>
            Далее
          </Button>
        </div>
      )}
    </div>
  );
}