import { UserRole, ROLE_META } from '@/types';
import { cn } from '@/lib/utils';

interface RoleBadgeProps {
  role: UserRole;
  size?: 'sm' | 'md';
  showIcon?: boolean;
}

export function RoleBadge({ role, size = 'sm', showIcon = true }: RoleBadgeProps) {
  if (role === 'USER') return null; // Обычным игрокам не показываем

  const meta = ROLE_META[role];

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full font-bold border',
        meta.color,
        meta.bgColor,
        size === 'sm' ? 'text-[10px] px-2 py-0.5 border-transparent' : 'text-xs px-2.5 py-1',
        role === 'PREMIUM' && 'border-amber-500/30',
        role === 'DEVELOPER' && 'border-purple-500/30',
        role === 'MODERATOR' && 'border-blue-500/30',
        role === 'TESTER' && 'border-green-500/30',
      )}
    >
      {showIcon && <span>{meta.icon}</span>}
      {meta.label}
    </span>
  );
}