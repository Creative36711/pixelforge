import { cn } from '@/lib/utils';

interface BadgeProps {
  children: React.ReactNode;
  variant?: 'default' | 'accent' | 'spark' | 'positive' | 'negative' | 'genre';
  className?: string;
}

export function Badge({ children, variant = 'default', className }: BadgeProps) {
  const variants = {
    default: 'bg-pf-surface-light text-pf-text-secondary border-pf-border',
    accent: 'bg-pf-accent/20 text-pf-accent-light border-pf-accent/30',
    spark: 'bg-amber-500/20 text-amber-300 border-amber-500/30',
    positive: 'bg-green-500/20 text-green-300 border-green-500/30',
    negative: 'bg-red-500/20 text-red-300 border-red-500/30',
    genre: 'bg-cyan-500/15 text-cyan-300 border-cyan-500/25',
  };

  return (
    <span
      className={cn(
        'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border',
        variants[variant],
        className,
      )}
    >
      {children}
    </span>
  );
}