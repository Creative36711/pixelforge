import { cn } from '@/lib/utils';
import { RANK_COLORS } from '@/types';
import { Shield } from 'lucide-react';

interface RankBadgeProps {
  rank: string;
  size?: 'sm' | 'md' | 'lg';
  showIcon?: boolean;
}

export function RankBadge({ rank, size = 'md', showIcon = true }: RankBadgeProps) {
  const color = RANK_COLORS[rank] || 'text-gray-400';

  const sizes = {
    sm: 'text-xs',
    md: 'text-sm',
    lg: 'text-base',
  };

  return (
    <div className={cn('inline-flex items-center gap-1 font-bold', color, sizes[size])}>
      {showIcon && <Shield size={size === 'sm' ? 12 : size === 'md' ? 14 : 18} />}
      {rank}
    </div>
  );
}