import { Zap, Plus } from 'lucide-react';
import Link from 'next/link';
import { formatSparks } from '@/lib/utils';

interface SparksBalanceProps {
  amount: number;
  showBuyButton?: boolean;
}

export function SparksBalance({ amount, showBuyButton = true }: SparksBalanceProps) {
  return (
    <div className="steam-card p-5">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-pf-text-muted mb-1">Баланс</p>
          <div className="flex items-center gap-2">
            <Zap size={24} className="text-pf-spark" />
            <span className="text-3xl font-black spark-glow">
              {formatSparks(amount)}
            </span>
            <span className="text-pf-text-muted font-medium">Sparks</span>
          </div>
        </div>

        {showBuyButton && (
          <Link
            href="/shop"
            className="flex items-center gap-1 px-4 py-2 rounded-lg
                       bg-gradient-to-r from-amber-500 to-orange-500
                       hover:from-amber-600 hover:to-orange-600
                       text-white font-medium text-sm transition-all duration-200
                       shadow-md hover:shadow-amber-500/25"
          >
            <Plus size={16} />
            Купить
          </Link>
        )}
      </div>
    </div>
  );
}