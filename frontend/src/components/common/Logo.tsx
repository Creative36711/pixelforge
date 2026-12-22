import Link from 'next/link';
import { Flame } from 'lucide-react';

interface LogoProps {
  size?: 'sm' | 'md' | 'lg';
}

export function Logo({ size = 'md' }: LogoProps) {
  const sizes = {
    sm: 'text-lg',
    md: 'text-2xl',
    lg: 'text-4xl',
  };

  const iconSizes = {
    sm: 16,
    md: 24,
    lg: 36,
  };

  return (
    <Link href="/" className="flex items-center gap-2 group">
      <div className="relative">
        <Flame
          size={iconSizes[size]}
          className="text-pf-accent group-hover:text-pf-accent-light transition-colors"
        />
        <Flame
          size={iconSizes[size]}
          className="absolute inset-0 text-pf-accent blur-sm opacity-50 group-hover:opacity-75 transition-opacity"
        />
      </div>
      <span className={`font-black tracking-tight ${sizes[size]}`}>
        <span className="text-pf-text">Pixel</span>
        <span className="gradient-text">forge</span>
      </span>
    </Link>
  );
}