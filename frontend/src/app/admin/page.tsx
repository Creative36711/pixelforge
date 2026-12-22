'use client';

import { useEffect, useState } from 'react';
import { adminAPI } from '@/lib/api';
import {
  Users, Gamepad2, Trophy, Zap,
  TrendingUp, Star, BarChart3, UserCheck,
} from 'lucide-react';

interface Stats {
  users: { total: number; newToday: number };
  games: { total: number; active: number };
  activity: { totalPlays: number; totalReviews: number; totalTransactions: number };
  economy: { totalSparksInCirculation: number };
  topGames: { title: string; totalPlays: number; slug: string; avgRating: number }[];
  roleDistribution: { role: string; count: number }[];
}

const ROLE_LABELS: Record<string, string> = {
  USER: 'Игроки',
  PREMIUM: 'Premium',
  TESTER: 'Тестировщики',
  MODERATOR: 'Модераторы',
  DEVELOPER: 'Разработчики',
};

export default function AdminDashboard() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    try {
      const { data } = await adminAPI.getStats();
      setStats(data);
    } catch (error) {
      console.error('Failed to load stats:', error);
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="h-8 w-48 bg-pf-surface-light rounded animate-pulse" />
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="h-24 bg-pf-surface-light rounded-lg animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  if (!stats) return null;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-black">Статистика платформы</h1>
        <p className="text-pf-text-muted mt-1">Обзор всех данных Pixelforge</p>
      </div>

      {/* Основные метрики */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard icon={Users} label="Пользователей" value={stats.users.total} sub={`+${stats.users.newToday} сегодня`} color="text-blue-400" />
        <StatCard icon={Gamepad2} label="Игр" value={stats.games.active} sub={`${stats.games.total} всего`} color="text-pf-accent-light" />
        <StatCard icon={TrendingUp} label="Прохождений" value={stats.activity.totalPlays} color="text-green-400" />
        <StatCard icon={Star} label="Отзывов" value={stats.activity.totalReviews} color="text-yellow-400" />
        <StatCard icon={Zap} label="Sparks в обороте" value={stats.economy.totalSparksInCirculation.toLocaleString()} color="text-pf-spark" />
        <StatCard icon={BarChart3} label="Транзакций" value={stats.activity.totalTransactions} color="text-purple-400" />
        <StatCard
          icon={UserCheck}
          label="Спец. роли"
          value={stats.roleDistribution
            .filter(r => !['USER', 'PREMIUM', 'BANNED'].includes(r.role))
            .reduce((s, r) => s + r.count, 0)}
          color="text-cyan-400"
        />
        <StatCard icon={Trophy} label="Всего игр" value={stats.games.total} color="text-amber-400" />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Топ игры */}
        <div className="steam-card p-6">
          <h2 className="font-bold text-lg mb-4 flex items-center gap-2">
            <TrendingUp size={18} className="text-pf-accent-light" />
            Топ игры по прохождениям
          </h2>
          <div className="space-y-3">
            {stats.topGames.map((game, i) => (
              <div key={game.slug} className="flex items-center gap-3">
                <span className="text-pf-text-muted font-mono text-sm w-5">{i + 1}</span>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-sm truncate">{game.title}</p>
                  <p className="text-xs text-pf-text-muted">{game.avgRating}% положительных</p>
                </div>
                <span className="text-pf-spark font-bold text-sm">{game.totalPlays}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Распределение ролей */}
        <div className="steam-card p-6">
          <h2 className="font-bold text-lg mb-4 flex items-center gap-2">
            <Users size={18} className="text-pf-accent-light" />
            Распределение ролей
          </h2>
          <div className="space-y-3">
            {stats.roleDistribution.map((item) => (
              <div key={item.role} className="flex items-center justify-between">
                <span className="text-sm">{ROLE_LABELS[item.role] || item.role}</span>
                <div className="flex items-center gap-2">
                  <div className="w-32 h-2 bg-pf-darker rounded-full overflow-hidden">
                    <div
                      className="h-full bg-pf-accent rounded-full"
                      style={{
                        width: `${Math.min((item.count / stats.users.total) * 100, 100)}%`,
                      }}
                    />
                  </div>
                  <span className="text-sm font-bold w-10 text-right">{item.count}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function StatCard({ icon: Icon, label, value, sub, color }: {
  icon: any; label: string; value: any; sub?: string; color: string;
}) {
  return (
    <div className="steam-card p-5">
      <div className="flex items-center gap-3 mb-2">
        <div className={`p-2 rounded-lg bg-pf-surface-light ${color}`}>
          <Icon size={18} />
        </div>
        <span className="text-xs text-pf-text-muted">{label}</span>
      </div>
      <p className="text-2xl font-black">{value}</p>
      {sub && <p className="text-xs text-pf-text-muted mt-1">{sub}</p>}
    </div>
  );
}