import Image from 'next/image';
import { User } from '@/types';
import { RankBadge } from './RankBadge';
import { RoleBadge } from './RoleBadge';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { Calendar, Trophy } from 'lucide-react';
import { formatDate } from '@/lib/utils';

interface ProfileHeaderProps {
  user: User;
}

export function ProfileHeader({ user }: ProfileHeaderProps) {
  return (
    <div className="steam-card p-6">
      <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6">

        {/* Аватар */}
        <div className="relative w-24 h-24 flex-shrink-0">
          {user.avatarUrl ? (
            <img
              src={user.avatarUrl}
              alt={user.username}
              className="w-24 h-24 rounded-xl object-cover ring-2 ring-pf-accent/50"
            />
          ) : (
            <div className="w-24 h-24 rounded-xl bg-pf-accent/30 flex items-center justify-center text-3xl font-black text-pf-accent-light ring-2 ring-pf-accent/50">
              {user.username[0].toUpperCase()}
            </div>
          )}
        </div>

        <div className="flex-1 text-center sm:text-left">
          <div className="flex flex-col sm:flex-row items-center gap-2 mb-2 flex-wrap">
            <h1 className="text-2xl font-bold">{user.username}</h1>
            <RankBadge rank={user.rank} size="lg" />
            {user.role && user.role !== 'USER' && (
              <RoleBadge role={user.role} size="md" />
            )}
          </div>

          <div className="flex items-center gap-4 text-sm text-pf-text-muted justify-center sm:justify-start mb-4">
            <div className="flex items-center gap-1">
              <Trophy size={14} />
              <span>Рейтинг: {user.rating}</span>
            </div>
            <div className="flex items-center gap-1">
              <Calendar size={14} />
              <span>С {formatDate(user.createdAt)}</span>
            </div>
          </div>

          {user.nextRank && (
            <div className="max-w-md">
              <ProgressBar
                value={user.rating}
                max={user.nextRank.requiredRating}
                label={`До ранга "${user.nextRank.name}"`}
                color="accent"
              />
              <p className="text-xs text-pf-text-muted mt-1">
                Осталось {user.nextRank.remaining} рейтинга
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}