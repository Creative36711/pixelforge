'use client';

import { useState, useEffect } from 'react';
import { Zap, Gift, Clock, MessageCircle, ExternalLink, X } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { usersAPI, discordAPI } from '@/lib/api';
import { useAuthStore } from '@/store/useAuthStore';
import { formatSparks } from '@/lib/utils';
import toast from 'react-hot-toast';

function formatTimeUntil(dateStr: string | null): string {
  if (!dateStr) return '';
  const next = new Date(dateStr);
  const now = new Date();
  const diff = next.getTime() - now.getTime();
  if (diff <= 0) return '';
  const hours = Math.floor(diff / 3600000);
  const minutes = Math.floor((diff % 3600000) / 60000);
  return `${hours}ч ${minutes}м`;
}

export function DailyBonus() {
  const { user, fetchProfile } = useAuthStore();
  const [isLoading, setIsLoading] = useState(false);
  const [timeLeft, setTimeLeft] = useState('');
  const [discordError, setDiscordError] = useState<
    'not_connected' | 'not_in_guild' | null
  >(null);

  useEffect(() => {
    if (!user?.dailyBonus?.nextBonusTime) return;
    const update = () => setTimeLeft(formatTimeUntil(user.dailyBonus.nextBonusTime));
    update();
    const interval = setInterval(update, 60000);
    return () => clearInterval(interval);
  }, [user?.dailyBonus?.nextBonusTime]);

  // ─── Обработка query-параметров от Discord OAuth callback ───────────
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    const discordStatus = params.get('discord');
    const discordUsername = params.get('username');
    const discordMessage = params.get('message');

    if (discordStatus === 'connected' && discordUsername) {
      toast.success(`Discord подключён: ${discordUsername}!`, { duration: 5000 });
      fetchProfile();
      // Убираем параметры из URL
      window.history.replaceState({}, '', '/profile');
    } else if (discordStatus === 'error' && discordMessage) {
      toast.error(`Ошибка Discord: ${discordMessage}`);
      window.history.replaceState({}, '', '/profile');
    }
  }, []);

  if (!user?.dailyBonus) return null;

  const { amount, canClaim } = user.dailyBonus;
  const isDiscordConnected = !!user.discordId;

  const handleClaim = async () => {
    setDiscordError(null);
    setIsLoading(true);
    try {
      const { data } = await usersAPI.claimDailyBonus();
      toast.success(`🎁 ${data.message}`, { duration: 4000 });
      await fetchProfile();
    } catch (error: any) {
      const errorData = error.response?.data;
      const errorCode = errorData?.error;

      if (errorCode === 'DISCORD_NOT_CONNECTED') {
        setDiscordError('not_connected');
      } else if (errorCode === 'DISCORD_NOT_IN_GUILD') {
        setDiscordError('not_in_guild');
      } else {
        toast.error(errorData?.message || 'Ошибка получения бонуса');
      }
    } finally {
      setIsLoading(false);
    }
  };

  // ✅ Сначала получаем URL через axios (с токеном), потом редиректим
  const handleConnectDiscord = async () => {
    try {
      const { data } = await discordAPI.getOAuthUrl();
      window.location.href = data.url;
    } catch (error: any) {
      toast.error('Ошибка подключения Discord');
    }
  };

  const handleDisconnectDiscord = async () => {
    try {
      await discordAPI.disconnect();
      toast.success('Discord аккаунт отвязан');
      await fetchProfile();
      setDiscordError(null);
    } catch (error: any) {
      toast.error('Ошибка при отвязке Discord');
    }
  };

  return (
    <div className={`steam-card p-5 space-y-4 ${
      canClaim && isDiscordConnected
        ? 'border-amber-500/30 bg-amber-500/5'
        : 'border-pf-border'
    }`}>

      {/* ─── Основной блок бонуса ─── */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className={`p-2.5 rounded-xl ${
            canClaim && isDiscordConnected
              ? 'bg-amber-500/20 text-amber-400'
              : 'bg-pf-surface-light text-pf-text-muted'
          }`}>
            <Gift size={22} />
          </div>
          <div>
            <p className="font-semibold text-sm">Ежедневный бонус</p>
            <div className="flex items-center gap-1 mt-0.5">
              <Zap size={13} className="text-pf-spark" />
              <span className="text-pf-spark font-bold text-sm">
                +{formatSparks(amount)} Sparks
              </span>
              <span className="text-xs text-pf-text-muted ml-1">
                за ранг «{user.rank}»
              </span>
            </div>
          </div>
        </div>

        <div className="flex-shrink-0">
          {canClaim ? (
            <Button
              onClick={handleClaim}
              isLoading={isLoading}
              variant="spark"
              size="sm"
              className="gap-1.5"
            >
              <Gift size={14} />
              Забрать
            </Button>
          ) : (
            <div className="text-right">
              <div className="flex items-center gap-1 text-pf-text-muted text-xs">
                <Clock size={12} />
                <span>Следующий бонус</span>
              </div>
              <p className="text-sm font-medium text-pf-text mt-0.5">
                через {timeLeft || '...'}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* ─── Discord блок ─── */}
      <div className={`rounded-lg p-3 border text-sm ${
        isDiscordConnected
          ? 'bg-indigo-500/10 border-indigo-500/25'
          : 'bg-pf-surface-light border-pf-border'
      }`}>
        {isDiscordConnected ? (
          /* Подключён */
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-green-400" />
              <MessageCircle size={14} className="text-indigo-400" />
              <span className="text-indigo-300 font-medium">
                {user.discordUsername}
              </span>
              <span className="text-xs text-pf-text-muted">— Discord подключён</span>
            </div>
            <button
              onClick={handleDisconnectDiscord}
              className="text-pf-text-muted hover:text-red-400 transition-colors"
              title="Отвязать Discord"
            >
              <X size={14} />
            </button>
          </div>
        ) : (
          /* Не подключён */
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-pf-text-muted">
              <MessageCircle size={14} />
              <span className="text-xs">Для бонуса нужен Discord</span>
            </div>
            <button
              onClick={handleConnectDiscord}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-500/20 hover:bg-indigo-500/30 text-indigo-300 text-xs font-medium transition-colors border border-indigo-500/30"
            >
              <MessageCircle size={12} />
              Подключить
              <ExternalLink size={11} />
            </button>
          </div>
        )}
      </div>

      {/* ─── Ошибки Discord ─── */}
      {discordError === 'not_connected' && (
        <div className="rounded-lg p-3 bg-indigo-500/10 border border-indigo-500/25 text-xs text-indigo-300">
          <p className="font-medium mb-1">🎮 Подключите Discord для получения бонуса</p>
          <p className="text-indigo-300/70">
            Ежедневные Sparks доступны только участникам нашего Discord сервера.
          </p>
          <button
            onClick={handleConnectDiscord}
            className="mt-2 flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-500/30 hover:bg-indigo-500/50 text-indigo-200 font-medium transition-colors"
          >
            <MessageCircle size={12} />
            Подключить Discord
          </button>
        </div>
      )}

      {discordError === 'not_in_guild' && (
        <div className="rounded-lg p-3 bg-red-500/10 border border-red-500/25 text-xs text-red-300">
          <p className="font-medium mb-1">❌ Вы не на нашем Discord сервере</p>
          <p className="text-red-300/70 mb-2">
            Зайдите на сервер Pixelforge и попробуйте снова.
          </p>
          <a
            href="https://discord.gg/твой_инвайт"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-500/30 hover:bg-indigo-500/50 text-indigo-200 font-medium transition-colors"
          >
            <ExternalLink size={11} />
            Войти на сервер
          </a>
        </div>
      )}

      {/* ─── Прогресс-бар ─── */}
      {!canClaim && (
        <div>
          <div className="h-1 bg-pf-darker rounded-full overflow-hidden">
            <div className="h-full bg-pf-accent/30 rounded-full" style={{ width: '100%' }} />
          </div>
          <p className="text-[10px] text-pf-text-muted mt-1">
            Возвращайтесь завтра за новым бонусом
          </p>
        </div>
      )}
    </div>
  );
}