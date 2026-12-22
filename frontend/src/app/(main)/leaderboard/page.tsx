'use client';

import { useEffect, useState } from 'react';
import { Trophy, Medal, Crown } from 'lucide-react';
import { usersAPI } from '@/lib/api';
import { RankBadge } from '@/components/profile/RankBadge';
import { UserRole, ROLE_META } from '@/types';
import { cn } from '@/lib/utils';

interface LeaderboardUser {
  id: string;
  username: string;
  avatarUrl: string | null;
  rating: number;
  rank: string;
  role: UserRole;
}

export default function LeaderboardPage() {
  const [users, setUsers] = useState<LeaderboardUser[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => { loadLeaderboard(); }, []);

  const loadLeaderboard = async () => {
    try {
      const { data } = await usersAPI.getLeaderboard(50);
      setUsers(data);
    } catch (error) {
      console.error('Failed to load leaderboard:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const getPlaceIcon = (index: number) => {
    switch (index) {
      case 0: return <Crown size={20} className="text-yellow-400" />;
      case 1: return <Medal size={20} className="text-gray-300" />;
      case 2: return <Medal size={20} className="text-amber-600" />;
      default: return <span className="w-5 text-center text-sm text-pf-text-muted font-mono">{index + 1}</span>;
    }
  };

  const getRoleGlow = (role: UserRole) => {
    switch (role) {
      case 'DEVELOPER': return 'shadow-[0_0_12px_rgba(168,85,247,0.15)] border-purple-500/25';
      case 'MODERATOR': return 'shadow-[0_0_12px_rgba(59,130,246,0.15)] border-blue-500/25';
      case 'PREMIUM':   return 'shadow-[0_0_12px_rgba(245,158,11,0.12)] border-amber-500/25';
      case 'TESTER':    return 'shadow-[0_0_10px_rgba(34,197,94,0.1)] border-green-500/20';
      default: return '';
    }
  };

  return (
    <div className="page-container py-8">
      <div className="text-center mb-8">
        <Trophy size={40} className="text-yellow-400 mx-auto mb-3" />
        <h1 className="text-3xl font-bold">Таблица лидеров</h1>
        <p className="text-pf-text-muted mt-1">Лучшие игроки Pixelforge</p>
      </div>

      <div className="max-w-2xl mx-auto">
        {isLoading ? (
          <div className="space-y-2">
            {Array.from({ length: 10 }).map((_, i) => (
              <div key={i} className="steam-card p-4 h-16 animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="space-y-2">
            {users.map((u, index) => {
              const roleMeta = u.role !== 'USER' ? ROLE_META[u.role] : null;
              const roleGlow = getRoleGlow(u.role);

              return (
                <div
                  key={u.id}
                  className={cn(
                    'steam-card p-4 flex items-center gap-4 border',
                    index < 3 ? 'border-yellow-500/20' : 'border-pf-border',
                    roleGlow,
                  )}
                >
                  {/* Место */}
                  <div className="w-8 flex justify-center flex-shrink-0">
                    {getPlaceIcon(index)}
                  </div>

                  {/* ✅ Аватар */}
                  <div className={cn(
                    'w-10 h-10 rounded-lg overflow-hidden flex items-center justify-center text-sm font-bold flex-shrink-0',
                    !u.avatarUrl && (roleMeta
                      ? `${roleMeta.bgColor} ${roleMeta.color}`
                      : 'bg-pf-accent/20 text-pf-accent-light'),
                  )}>
                    {u.avatarUrl ? (
                      <img
                        src={u.avatarUrl}
                        alt={u.username}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      u.username[0].toUpperCase()
                    )}
                  </div>

                  {/* Имя, ранг, роль */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="font-medium truncate">{u.username}</p>
                      {roleMeta && (
                        <span className={cn('text-xs font-bold flex items-center gap-0.5', roleMeta.color)}>
                          {roleMeta.icon} {roleMeta.label}
                        </span>
                      )}
                    </div>
                    <RankBadge rank={u.rank} size="sm" />
                  </div>

                  {/* Рейтинг */}
                  <div className="flex items-center gap-1 flex-shrink-0">
                    <Trophy size={14} className="text-yellow-400" />
                    <span className="font-bold text-yellow-400">
                      {u.rating.toLocaleString()}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}