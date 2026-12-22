import { cn } from '@/lib/utils';

interface ProgressBarProps {
  value: number;
  max: number;
  label?: string;
  showPercent?: boolean;
  color?: 'accent' | 'spark' | 'positive';
  className?: string;
}

export function ProgressBar({
  value,
  max,
  label,
  showPercent = true,
  color = 'accent',
  className,
}: ProgressBarProps) {
  const percent = Math.min((value / max) * 100, 100);

  const colors = {
    accent: 'bg-pf-accent',
    spark: 'bg-gradient-to-r from-amber-500 to-orange-500',
    positive: 'bg-pf-positive',
  };

  return (
    <div className={cn('w-full', className)}>
      {(label || showPercent) && (
        <div className="flex justify-between text-sm mb-1">
          {label && <span className="text-pf-text-secondary">{label}</span>}
          {showPercent && (
            <span className="text-pf-text-muted">{Math.round(percent)}%</span>
          )}
        </div>
      )}
      <div className="h-2 bg-pf-darker rounded-full overflow-hidden">
        <div
          className={cn('h-full rounded-full transition-all duration-500', colors[color])}
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  );
}