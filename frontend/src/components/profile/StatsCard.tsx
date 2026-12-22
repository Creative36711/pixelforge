import { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

interface StatsCardProps {
  icon: LucideIcon;
  label: string;
  value: string | number;
  color?: string;
}

export function StatsCard({ icon: Icon, label, value, color = 'text-pf-accent-light' }: StatsCardProps) {
  return (
    <div className="steam-card p-4 flex items-center gap-3">
      <div className={cn('p-2 rounded-lg bg-pf-surface-light', color)}>
        <Icon size={20} />
      </div>
      <div>
        <p className="text-2xl font-bold">{value}</p>
        <p className="text-xs text-pf-text-muted">{label}</p>
      </div>
    </div>
  );
}