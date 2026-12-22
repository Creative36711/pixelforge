import { cn } from '@/lib/utils';

interface TagProps {
  children: React.ReactNode;
  active?: boolean;
  onClick?: () => void;
  className?: string;
}

export function Tag({ children, active, onClick, className }: TagProps) {
  return (
    <button
      onClick={onClick}
      className={cn(
        'px-3 py-1 rounded-full text-xs font-medium transition-all duration-200',
        active
          ? 'bg-pf-accent text-white shadow-sm'
          : 'bg-pf-surface-light text-pf-text-secondary hover:bg-pf-surface-hover hover:text-pf-text border border-pf-border',
        onClick && 'cursor-pointer',
        className,
      )}
    >
      {children}
    </button>
  );
}