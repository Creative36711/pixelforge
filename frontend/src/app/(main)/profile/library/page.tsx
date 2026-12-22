'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Play, ArrowLeft, Clock, RefreshCw, Zap } from 'lucide-react';
import { UserGame } from '@/types';
import { transactionsAPI } from '@/lib/api';
import { useAuthStore } from '@/store/useAuthStore';
import { GameCard } from '@/components/games/GameCard';
import { Button } from '@/components/ui/Button';
import { Skeleton } from '@/components/ui/Skeleton';
import { formatSparks } from '@/lib/utils';
import toast from 'react-hot-toast';

// ─── Вспомогательные функции ──────────────────────────────────────────

function getDaysLeft(expiresAt: string): number {
  const diff = new Date(expiresAt).getTime() - Date.now();
  return Math.ceil(diff / 86400000);
}

function ExpiryBadge({ expiresAt }: { expiresAt: string }) {
  const daysLeft = getDaysLeft(expiresAt);

  if (daysLeft <= 0) {
    return (
      <div className="absolute top-2 right-2 z-10 px-2 py-0.5 rounded text-[10px] font-bold bg-red-600 text-white shadow">
        Истекла
      </div>
    );
  }

  if (daysLeft <= 3) {
    return (
      <div className="absolute top-2 right-2 z-10 px-2 py-0.5 rounded text-[10px] font-bold bg-red-500 text-white shadow animate-pulse">
        {daysLeft} дн.
      </div>
    );
  }

  if (daysLeft <= 7) {
    return (
      <div className="absolute top-2 right-2 z-10 px-2 py-0.5 rounded text-[10px] font-bold bg-amber-500 text-white shadow">
        {daysLeft} дн.
      </div>
    );
  }

  return (
    <div className="absolute top-2 right-2 z-10 px-2 py-0.5 rounded text-[10px] font-medium bg-black/70 text-white backdrop-blur">
      до {new Date(expiresAt).toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' })}
    </div>
  );
}

// ─── Карточка библиотеки с кнопкой продления ─────────────────────────

function LibraryCard({ item, onRenew }: { item: UserGame; onRenew: (slug: string) => void }) {
  const isRented = !!item.expiresAt;
  const daysLeft = item.expiresAt ? getDaysLeft(item.expiresAt) : null;
  const isExpiringSoon = daysLeft !== null && daysLeft <= 7;

  return (
    <div className="relative flex flex-col">
      {/* Обложка-карточка */}
      <div className="relative">
        <GameCard game={item.game} />

        {/* Бейдж срока */}
        {item.expiresAt && <ExpiryBadge expiresAt={item.expiresAt} />}
      </div>

      {/* Панель продления — только для арендованных с истекающим сроком */}
      {isRented && isExpiringSoon && !item.game.isFree && (
        <div className={`mt-1 px-3 py-2 rounded-lg border text-xs flex items-center justify-between gap-2 ${
          daysLeft! <= 3
            ? 'bg-red-500/10 border-red-500/30'
            : 'bg-amber-500/10 border-amber-500/20'
        }`}>
          <div className="flex items-center gap-1.5">
            <Clock size={12} className={daysLeft! <= 3 ? 'text-red-400' : 'text-amber-400'} />
            <span className={daysLeft! <= 3 ? 'text-red-300' : 'text-amber-300'}>
              {daysLeft! <= 0 ? 'Аренда истекла' : `Осталось ${daysLeft} дн.`}
            </span>
          </div>
          <button
            onClick={() => onRenew(item.game.slug)}
            className={`flex items-center gap-1 px-2 py-0.5 rounded font-medium transition-colors ${
              daysLeft! <= 3
                ? 'bg-red-500/20 hover:bg-red-500/40 text-red-300'
                : 'bg-amber-500/20 hover:bg-amber-500/40 text-amber-300'
            }`}
          >
            <RefreshCw size={10} />
            Продлить
          </button>
        </div>
      )}
    </div>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────

export default function LibraryPage() {
  const router = useRouter();
  const { user, isAuthenticated, isLoading: authLoading, fetchProfile } = useAuthStore();
  const [library, setLibrary]     = useState<UserGame[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [renewingSlug, setRenewingSlug] = useState<string | null>(null);

  useEffect(() => {
    if (!authLoading && !isAuthenticated) { router.push('/login'); return; }
    if (isAuthenticated) loadLibrary();
  }, [isAuthenticated, authLoading]);

  const loadLibrary = async () => {
    try {
      const { data } = await transactionsAPI.getLibrary();
      setLibrary(data);
    } catch (error) {
      console.error('Failed to load library:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleRenew = async (gameSlug: string) => {
    setRenewingSlug(gameSlug);
    try {
      const { data } = await transactionsAPI.purchaseGame(gameSlug);
      toast.success(data.message);
      await loadLibrary();
      await fetchProfile();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Ошибка продления');
    } finally {
      setRenewingSlug(null);
    }
  };

  // Сортировка: сначала истекающие
  const sortedLibrary = [...library].sort((a, b) => {
    if (!a.expiresAt && !b.expiresAt) return 0;
    if (!a.expiresAt) return 1;   // бессрочные — в конец
    if (!b.expiresAt) return -1;
    return new Date(a.expiresAt).getTime() - new Date(b.expiresAt).getTime();
  });

  // Группируем: арендованные и бессрочные
  const rented    = sortedLibrary.filter(ug => !!ug.expiresAt);
  const permanent = sortedLibrary.filter(ug => !ug.expiresAt);

  const totalCount = library.length;
  const expiringCount = rented.filter(ug => getDaysLeft(ug.expiresAt!) <= 7).length;

  return (
    <div className="page-container py-8">
      <Link
        href="/profile"
        className="inline-flex items-center gap-2 text-pf-text-muted hover:text-pf-text transition-colors mb-6"
      >
        <ArrowLeft size={16} />
        Назад в профиль
      </Link>

      {/* Заголовок */}
      <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
        <div>
          <h1 className="text-3xl font-bold">Моя библиотека</h1>
          <p className="text-pf-text-muted mt-1">
            {totalCount} {totalCount === 1 ? 'игра' : totalCount >= 2 && totalCount <= 4 ? 'игры' : 'игр'} в коллекции
          </p>
        </div>

        {/* Предупреждение об истекающих арендах */}
        {expiringCount > 0 && (
          <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-amber-500/10 border border-amber-500/25 text-amber-300 text-sm">
            <Clock size={16} />
            <span>{expiringCount} {expiringCount === 1 ? 'игра' : 'игры'} требует продления</span>
          </div>
        )}
      </div>

      {/* Баланс (для удобства продления) */}
      {user && rented.length > 0 && (
        <div className="steam-card p-3 mb-6 flex items-center gap-2 text-sm">
          <Zap size={16} className="text-pf-spark" />
          <span className="text-pf-text-muted">Ваш баланс:</span>
          <span className="font-bold text-pf-spark">{formatSparks(user.sparks)} Sparks</span>
          <Link href="/shop" className="ml-auto text-xs text-pf-accent-light hover:underline">
            Пополнить →
          </Link>
        </div>
      )}

      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="space-y-2">
              <Skeleton className="aspect-[16/9] rounded-xl" />
              <Skeleton className="h-5 w-3/4" />
              <Skeleton className="h-4 w-1/2" />
            </div>
          ))}
        </div>
      ) : totalCount === 0 ? (
        <div className="text-center py-16 steam-card">
          <p className="text-pf-text-muted text-lg mb-4">Библиотека пуста</p>
          <Link href="/store">
            <Button className="gap-2">
              <Play size={16} />
              Перейти в магазин
            </Button>
          </Link>
        </div>
      ) : (
        <div className="space-y-8">
          {/* Арендованные игры */}
          {rented.length > 0 && (
            <div>
              {permanent.length > 0 && (
                <h2 className="text-sm font-semibold text-pf-text-muted uppercase tracking-wider mb-3 flex items-center gap-2">
                  <Clock size={14} />
                  Арендованные игры
                </h2>
              )}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                {rented.map((ug) => (
                  <LibraryCard key={ug.id} item={ug} onRenew={handleRenew} />
                ))}
              </div>
            </div>
          )}

          {/* Бессрочные игры (бесплатные / premium / tester) */}
          {permanent.length > 0 && (
            <div>
              {rented.length > 0 && (
                <h2 className="text-sm font-semibold text-pf-text-muted uppercase tracking-wider mb-3 flex items-center gap-2">
                  <Play size={14} />
                  Бессрочный доступ
                </h2>
              )}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                {permanent.map((ug) => (
                  <GameCard key={ug.id} game={ug.game} />
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}