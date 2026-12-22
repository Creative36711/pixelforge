// frontend/src/app/(main)/profile/history/page.tsx

'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Clock, Zap, Trophy } from 'lucide-react';
import { GameResult } from '@/types';
import { gameResultsAPI } from '@/lib/api';
import { useAuthStore } from '@/store/useAuthStore';
import { formatPlayTime, formatDate, formatSparks } from '@/lib/utils';

export default function HistoryPage() {
  const router = useRouter();
  const { isAuthenticated, isLoading: authLoading } = useAuthStore();
  const [history, setHistory] = useState<GameResult[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.push('/login');
      return;
    }
    if (isAuthenticated) loadHistory();
  }, [isAuthenticated, authLoading]);

  const loadHistory = async () => {
    try {
      const { data } = await gameResultsAPI.getHistory();
      setHistory(data);
    } catch (error) {
      console.error('Failed to load history:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="page-container py-8">
      <Link
        href="/profile"
        className="inline-flex items-center gap-2 text-pf-text-muted hover:text-pf-text transition-colors mb-6"
      >
        <ArrowLeft size={16} />
        Назад в профиль
      </Link>

      <h1 className="text-3xl font-bold mb-6">История прохождений</h1>

      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="steam-card p-4 h-20 animate-pulse" />
          ))}
        </div>
      ) : history.length === 0 ? (
        <div className="text-center py-16 steam-card">
          <p className="text-pf-text-muted text-lg">Пока нет прохождений</p>
        </div>
      ) : (
        <div className="space-y-3">
          {history.map((result) => (
            <div
              key={result.id}
              className="steam-card p-4 flex items-center gap-4"
            >
              {/* Обложка */}
              <div className="w-16 h-16 rounded-lg bg-pf-surface-light flex items-center justify-center flex-shrink-0">
                <span className="text-xl font-bold text-pf-accent-light/40">
                  {result.game.title[0]}
                </span>
              </div>

              {/* Инфо */}
              <div className="flex-1 min-w-0">
                <Link
                  href={`/store/${result.game.slug}`}
                  className="font-medium hover:text-pf-accent-light transition-colors"
                >
                  {result.game.title}
                </Link>
                <p className="text-sm text-pf-text-muted mt-0.5">
                  {Math.round(result.completionPercent)}% пройдено
                </p>
              </div>

              {/* Награды */}
              <div className="flex items-center gap-4 flex-shrink-0">
                <div className="flex items-center gap-1 text-sm">
                  <Zap size={14} className="text-pf-spark" />
                  <span className="font-medium text-pf-spark">
                    +{formatSparks(result.sparksEarned)}
                  </span>
                </div>
                <div className="flex items-center gap-1 text-sm">
                  <Trophy size={14} className="text-yellow-400" />
                  <span className="font-medium text-yellow-400">
                    +{result.bonusRating}
                  </span>
                </div>
                <div className="flex items-center gap-1 text-sm text-pf-text-muted">
                  <Clock size={14} />
                  {formatPlayTime(result.playTimeSeconds)}
                </div>
              </div>

              {/* Дата */}
              <span className="text-xs text-pf-text-muted flex-shrink-0 hidden md:block">
                {formatDate(result.completedAt)}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}