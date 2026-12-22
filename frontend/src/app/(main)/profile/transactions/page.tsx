'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Zap, ArrowUpRight, ArrowDownLeft } from 'lucide-react';
import { Transaction } from '@/types';
import { transactionsAPI } from '@/lib/api';
import { useAuthStore } from '@/store/useAuthStore';
import { formatDate, formatSparks } from '@/lib/utils';

function formatTransactionDescription(description: string): string {
  if (!description) return '';

  return description
    .replace(/\s*\([+-]?\d+(?:[.,]\d+)?\s*Sparks\)\s*$/i, '')
    .trim();
}

export default function TransactionsPage() {
  const router = useRouter();
  const { isAuthenticated, isLoading: authLoading } = useAuthStore();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.push('/login');
      return;
    }
    if (isAuthenticated) loadTransactions();
  }, [isAuthenticated, authLoading]);

  const loadTransactions = async () => {
    try {
      const { data } = await transactionsAPI.getAll();
      setTransactions(data.transactions);
    } catch (error) {
      console.error('Failed to load transactions:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="page-container py-8">
      <Link
        href="/profile"
        className="inline-flex items-center gap-2 text-pf-text-muted hover:text-pf-text transition-colors mb-6"
      >
        <ArrowLeft size={16} />
        Назад в профиль
      </Link>

      <h1 className="text-3xl font-bold mb-6">Транзакции</h1>

      {isLoading ? (
        <div className="space-y-2">
          {Array.from({ length: 10 }).map((_, i) => (
            <div key={i} className="steam-card p-4 h-16 animate-pulse" />
          ))}
        </div>
      ) : transactions.length === 0 ? (
        <div className="text-center py-16 steam-card">
          <p className="text-pf-text-muted text-lg">Нет транзакций</p>
        </div>
      ) : (
        <div className="space-y-2">
          {transactions.map((tx) => (
            <div
              key={tx.id}
              className="steam-card p-4 flex items-center justify-between"
            >
              <div className="flex items-center gap-3">
                <div
                  className={`p-2 rounded-lg ${
                    tx.amount > 0
                      ? 'bg-green-500/15 text-pf-positive'
                      : 'bg-red-500/15 text-pf-negative'
                  }`}
                >
                  {tx.amount > 0 ? (
                    <ArrowDownLeft size={16} />
                  ) : (
                    <ArrowUpRight size={16} />
                  )}
                </div>
                <div>
                  <p className="text-sm font-medium">
                    {formatTransactionDescription(tx.description)}
                  </p>
                  <p className="text-xs text-pf-text-muted">
                    {formatDate(tx.createdAt)}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1">
                <Zap
                  size={14}
                  className={tx.amount > 0 ? 'text-pf-positive' : 'text-pf-negative'}
                />
                <span
                  className={`font-bold ${
                    tx.amount > 0 ? 'text-pf-positive' : 'text-pf-negative'
                  }`}
                >
                  {tx.amount > 0 ? '+' : ''}
                  {formatSparks(tx.amount)}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}