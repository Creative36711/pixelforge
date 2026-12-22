'use client';

import { useEffect, useState } from 'react';
import { adminAPI } from '@/lib/api';
import { Button } from '@/components/ui/Button';
import { RankBadge } from '@/components/profile/RankBadge';
import { Zap, ArrowUpRight, ArrowDownLeft, Receipt } from 'lucide-react';
import { formatDate, formatSparks } from '@/lib/utils';

const TX_LABELS: Record<string, string> = {
  GAME_REWARD:      'Награда за игру',
  GAME_PURCHASE:    'Покупка игры',
  REAL_PURCHASE:    'Пополнение',
  PREMIUM_PURCHASE: 'Premium',
  SPARKS_TRANSFER:  'Перевод',
  ADMIN_ADJUSTMENT: 'Коррекция (admin)',
};

const TX_TYPE_OPTIONS = [
  { value: '', label: 'Все типы' },
  { value: 'GAME_REWARD', label: 'Награды' },
  { value: 'GAME_PURCHASE', label: 'Покупки игр' },
  { value: 'SPARKS_TRANSFER', label: 'Переводы' },
  { value: 'ADMIN_ADJUSTMENT', label: 'Коррекции (admin)' },
  { value: 'REAL_PURCHASE', label: 'Пополнения' },
  { value: 'PREMIUM_PURCHASE', label: 'Premium' },
];

interface AdminTransaction {
  id: string;
  type: string;
  amount: number;
  description: string;
  createdAt: string;
  user: { id: string; username: string; rank: string; role: string };
}

export default function AdminTransactionsPage() {
  const [transactions, setTransactions] = useState<AdminTransaction[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [typeFilter, setTypeFilter] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => { loadTransactions(); }, [page, typeFilter]);

  const loadTransactions = async () => {
    setIsLoading(true);
    try {
      const { data } = await adminAPI.getAllTransactions({
        page,
        limit: 50,
        type: typeFilter || undefined,
      });
      setTransactions(data.transactions);
      setTotal(data.total);
    } finally {
      setIsLoading(false);
    }
  };

  const totalPages = Math.ceil(total / 50);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-black flex items-center gap-3">
          <Receipt size={28} className="text-pf-accent-light" />
          Транзакции платформы
        </h1>
        <p className="text-pf-text-muted mt-1">Всего: {total}</p>
      </div>

      {/* Фильтр по типу */}
      <div className="flex items-center gap-3">
        <select
          value={typeFilter}
          onChange={(e) => { setTypeFilter(e.target.value); setPage(1); }}
          className="steam-input max-w-xs text-sm py-2"
        >
          {TX_TYPE_OPTIONS.map(opt => (
            <option key={opt.value} value={opt.value}>{opt.label}</option>
          ))}
        </select>
      </div>

      {isLoading ? (
        <div className="space-y-2">
          {Array.from({ length: 10 }).map((_, i) => (
            <div key={i} className="steam-card p-4 h-16 animate-pulse" />
          ))}
        </div>
      ) : transactions.length === 0 ? (
        <div className="steam-card p-12 text-center text-pf-text-muted">
          Транзакции не найдены
        </div>
      ) : (
        <div className="space-y-2">
          {transactions.map((tx) => (
            <div key={tx.id} className="steam-card p-4 flex items-center gap-4">
              {/* Иконка */}
              <div className={`p-2 rounded-lg flex-shrink-0 ${
                tx.amount > 0
                  ? 'bg-green-500/15 text-pf-positive'
                  : 'bg-red-500/15 text-pf-negative'
              }`}>
                {tx.amount > 0 ? <ArrowDownLeft size={16} /> : <ArrowUpRight size={16} />}
              </div>

              {/* Пользователь */}
              <div className="w-40 flex-shrink-0">
                <p className="text-sm font-medium truncate">{tx.user.username}</p>
                <RankBadge rank={tx.user.rank} size="sm" showIcon={false} />
              </div>

              {/* Тип */}
              <div className="w-36 flex-shrink-0">
                <span className="text-xs px-2 py-0.5 rounded-full bg-pf-surface-light border border-pf-border text-pf-text-secondary">
                  {TX_LABELS[tx.type] ?? tx.type}
                </span>
              </div>

              {/* Описание */}
              <div className="flex-1 min-w-0">
                <p className="text-sm text-pf-text-secondary truncate">{tx.description}</p>
              </div>

              {/* Сумма */}
              <div className="flex items-center gap-1 flex-shrink-0 w-24 justify-end">
                <Zap size={13} className={tx.amount > 0 ? 'text-pf-positive' : 'text-pf-negative'} />
                <span className={`font-bold text-sm ${tx.amount > 0 ? 'text-pf-positive' : 'text-pf-negative'}`}>
                  {tx.amount > 0 ? '+' : ''}{formatSparks(tx.amount)}
                </span>
              </div>

              {/* Дата */}
              <span className="text-xs text-pf-text-muted flex-shrink-0 hidden lg:block w-28 text-right">
                {formatDate(tx.createdAt)}
              </span>
            </div>
          ))}
        </div>
      )}

      {/* Пагинация */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-3">
          <Button variant="secondary" size="sm" disabled={page <= 1} onClick={() => setPage(p => p - 1)}>
            Назад
          </Button>
          <span className="text-sm text-pf-text-muted">{page} / {totalPages}</span>
          <Button variant="secondary" size="sm" disabled={page >= totalPages} onClick={() => setPage(p => p + 1)}>
            Далее
          </Button>
        </div>
      )}
    </div>
  );
}