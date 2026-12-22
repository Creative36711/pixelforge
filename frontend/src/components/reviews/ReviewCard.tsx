import { ThumbsUp, ThumbsDown } from 'lucide-react';
import { Review, UserRole, ROLE_META } from '@/types';
import { RankBadge } from '@/components/profile/RankBadge';
import { formatDate } from '@/lib/utils';
import { cn } from '@/lib/utils';

interface ReviewCardProps {
  review: Review;
}

export function ReviewCard({ review }: ReviewCardProps) {
  const roleMeta = review.user.role && review.user.role !== 'USER'
    ? ROLE_META[review.user.role]
    : null;

  return (
    <div className="steam-card p-4">
      <div className="flex items-start gap-3">
        {/* Аватар — с цветом роли если есть */}
        <div className={cn(
          'w-10 h-10 rounded-lg flex items-center justify-center text-sm font-bold flex-shrink-0',
          roleMeta ? `${roleMeta.bgColor} ${roleMeta.color}` : 'bg-pf-surface-light text-pf-accent-light',
        )}>
          {review.user.username[0].toUpperCase()}
        </div>

        <div className="flex-1 min-w-0">
          {/* Заголовок */}
          <div className="flex items-center gap-2 mb-1 flex-wrap">
            <span className="font-medium text-sm">{review.user.username}</span>
            <RankBadge rank={review.user.rank} size="sm" showIcon={false} />
            {/* Роль — иконка + цвет, не обычный badge */}
            {roleMeta && (
              <span className={cn('text-[11px] font-bold flex items-center gap-0.5', roleMeta.color)}>
                {roleMeta.icon} {roleMeta.label}
              </span>
            )}
            <span className="text-xs text-pf-text-muted">{formatDate(review.createdAt)}</span>
          </div>

          {/* Рекомендация */}
          <div className="flex items-center gap-1.5 mb-2">
            {review.isPositive ? (
              <>
                <ThumbsUp size={14} className="text-pf-positive" />
                <span className="text-sm font-medium text-pf-positive">Рекомендует</span>
              </>
            ) : (
              <>
                <ThumbsDown size={14} className="text-pf-negative" />
                <span className="text-sm font-medium text-pf-negative">Не рекомендует</span>
              </>
            )}
          </div>

          {/* Текст */}
          <p className="text-sm text-pf-text-secondary leading-relaxed">{review.content}</p>
        </div>
      </div>
    </div>
  );
}