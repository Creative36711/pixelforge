// frontend/src/app/(main)/profile/transfer/page.tsx
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Zap, Send, AlertCircle, CheckCircle } from 'lucide-react';
import { useAuthStore } from '@/store/useAuthStore';
import { transactionsAPI } from '@/lib/api';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { RANKS } from '@/lib/ranks';
import { formatSparks } from '@/lib/utils';
import toast from 'react-hot-toast';

const TRANSFER_ROLES = ['PREMIUM', 'TESTER', 'MODERATOR', 'DEVELOPER'];
// Ветеран — индекс 9
const MIN_RANK_INDEX = 9;

export default function TransferPage() {
  const router = useRouter();
  const { user, fetchProfile } = useAuthStore();

  const [toUsername, setToUsername] = useState('');
  const [amount, setAmount] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  if (!user) {
    router.push('/login');
    return null;
  }

  const hasRoleAccess = TRANSFER_ROLES.includes(user.role);
  const userRankIndex = RANKS.findIndex(r => r.name === user.rank);
  const hasRankAccess = userRankIndex >= MIN_RANK_INDEX;
  const canTransfer = hasRoleAccess || hasRankAccess;

  const minRankName = RANKS[MIN_RANK_INDEX].name; // "Ветеран"

  const handleTransfer = async () => {
    const parsedAmount = parseInt(amount);
    if (!toUsername.trim()) { toast.error('Введите имя игрока'); return; }
    if (!parsedAmount || parsedAmount < 1) { toast.error('Введите корректную сумму'); return; }
    if (parsedAmount > user.sparks) { toast.error('Недостаточно Sparks'); return; }

    setIsLoading(true);
    try {
      const { data } = await transactionsAPI.transferSparks({
        toUsername: toUsername.trim(),
        amount: parsedAmount,
      });
      toast.success(data.message);
      setToUsername('');
      setAmount('');
      await fetchProfile();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Ошибка перевода');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="page-container py-8 max-w-lg mx-auto">
      <Link href="/profile" className="inline-flex items-center gap-2 text-pf-text-muted hover:text-pf-text transition-colors mb-6">
        <ArrowLeft size={16} />Назад в профиль
      </Link>

      <h1 className="text-3xl font-bold mb-2">Перевод Sparks</h1>
      <p className="text-pf-text-muted mb-6">Переведите Sparks другому игроку</p>

      <div className="steam-card p-4 mb-6 flex items-center gap-3">
        <Zap size={20} className="text-pf-spark" />
        <div>
          <p className="text-xs text-pf-text-muted">Ваш баланс</p>
          <p className="text-xl font-bold text-pf-spark">{formatSparks(user.sparks)} Sparks</p>
        </div>
      </div>

      {canTransfer && (
        <div className="flex items-center gap-2 p-3 rounded-lg bg-green-500/10 border border-green-500/20 mb-4">
          <CheckCircle size={16} className="text-green-400 flex-shrink-0" />
          <p className="text-xs text-green-300">
            {hasRoleAccess
              ? `Перевод доступен благодаря роли «${user.role}»`
              : `Перевод доступен — ранг «${user.rank}»`}
          </p>
        </div>
      )}

      {!canTransfer ? (
        <div className="steam-card p-6 text-center">
          <AlertCircle size={40} className="text-pf-text-muted mx-auto mb-3" />
          <h2 className="text-lg font-bold mb-2">Функция недоступна</h2>
          <p className="text-pf-text-muted text-sm mb-4">
            Перевод Sparks доступен начиная с ранга{' '}
            <span className="text-pf-accent-light font-bold">«{minRankName}»</span>
            {' '}или при наличии Premium / Tester / Moderator / Developer роли.
          </p>
          <div className="bg-pf-surface-light rounded-lg p-3 text-sm">
            <p className="text-pf-text-muted">
              Ваш ранг: <span className="text-pf-text font-medium">{user.rank}</span>
            </p>
            {user.nextRank && (
              <p className="text-pf-text-muted mt-1">
                До следующего ранга:{' '}
                <span className="text-pf-spark font-medium">{user.nextRank.remaining} рейтинга</span>
              </p>
            )}
          </div>
        </div>
      ) : (
        <div className="steam-card p-6 space-y-5">
          <Input
            label="Имя игрока"
            value={toUsername}
            onChange={(e) => setToUsername(e.target.value)}
            placeholder="Введите точное имя"
          />

          <div>
            <label className="block text-sm font-medium text-pf-text-secondary mb-1.5">
              Количество Sparks
            </label>
            <div className="relative">
              <Zap size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-pf-spark" />
              <input
                type="number"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="Например: 100"
                min={1}
                max={user.sparks}
                className="steam-input pl-10"
              />
            </div>
            <div className="flex gap-2 mt-2">
              {[10, 50, 100, 500].map((preset) => (
                <button
                  key={preset}
                  onClick={() => setAmount(String(Math.min(preset, user.sparks)))}
                  disabled={user.sparks < preset}
                  className="px-3 py-1 text-xs rounded-md bg-pf-surface-light border border-pf-border hover:border-pf-accent/50 transition-colors disabled:opacity-30"
                >
                  {preset}
                </button>
              ))}
              <button
                onClick={() => setAmount(String(user.sparks))}
                className="px-3 py-1 text-xs rounded-md bg-pf-surface-light border border-pf-border hover:border-pf-accent/50 transition-colors"
              >
                Все
              </button>
            </div>
          </div>

          <div className="flex items-start gap-2 p-3 rounded-lg bg-amber-500/10 border border-amber-500/20">
            <AlertCircle size={16} className="text-amber-400 flex-shrink-0 mt-0.5" />
            <p className="text-xs text-amber-300">
              Перевод необратим. Убедитесь в правильности имени игрока.
            </p>
          </div>

          <Button
            onClick={handleTransfer}
            isLoading={isLoading}
            disabled={!toUsername.trim() || !amount || parseInt(amount) < 1 || parseInt(amount) > user.sparks}
            className="w-full gap-2"
            size="lg"
          >
            <Send size={16} />
            Перевести Sparks
          </Button>
        </div>
      )}
    </div>
  );
}