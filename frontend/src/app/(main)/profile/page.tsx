'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  Library,
  Clock,
  Receipt,
  Settings,
  Gamepad2,
  Star,
  MessageSquare,
  ArrowRight,
  Send,
} from 'lucide-react';
import { useAuthStore } from '@/store/useAuthStore';
import { ProfileHeader } from '@/components/profile/ProfileHeader';
import { SparksBalance } from '@/components/profile/SparksBalance';
import { StatsCard } from '@/components/profile/StatsCard';
import { Skeleton } from '@/components/ui/Skeleton';
import { DailyBonus } from '@/components/profile/DailyBonus';
import { RanksTable } from '@/components/profile/RanksTable';

const PROFILE_LINKS = [
  {
    href: '/profile/library',
    label: 'Библиотека',
    desc: 'Ваши игры',
    icon: Library,
  },
  {
    href: '/profile/history',
    label: 'История',
    desc: 'Прохождения',
    icon: Clock,
  },
  {
    href: '/profile/transfer',
    label: 'Перевод Sparks',
    desc: 'Отправить другому игроку',
    icon: Send,
  },
  {
    href: '/profile/transactions',
    label: 'Транзакции',
    desc: 'История Sparks',
    icon: Receipt,
  },
  {
    href: '/profile/settings',
    label: 'Настройки',
    desc: 'Аккаунт',
    icon: Settings,
  },
];

const RANKS = [
  'Новичок', 'Игрок', 'Казуал', 'Азартный', 'Скилловый',
  'Знаток', 'Геймер', 'Профи', 'Мастер', 'Ветеран',
  'Лидер', 'Гроссмейстер', 'Эксперт', 'Спец', 'Элита',
  'Чемпион', 'Триумфатор', 'Титан', 'Кумир', 'Легенда',
];

export default function ProfilePage() {
  const router = useRouter();
  const { user, isAuthenticated, isLoading, fetchProfile } = useAuthStore();

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.push('/login');
    }
  }, [isLoading, isAuthenticated, router]);

  useEffect(() => {
    if (isAuthenticated) {
      fetchProfile();
    }
  }, [isAuthenticated, fetchProfile]);

  if (isLoading) {
    return (
      <div className="page-container py-8 space-y-4">
        <Skeleton className="h-40" />
        <Skeleton className="h-20" />
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-20" />
          ))}
        </div>
      </div>
    );
  }

  if (!user) return null;

  const userRankIndex = RANKS.indexOf(user.rank);
  const canTransfer =
    userRankIndex >= 9 ||
    ['PREMIUM', 'TESTER', 'MODERATOR', 'DEVELOPER'].includes(user.role);

  return (
    <div className="page-container py-8 space-y-6">

      {/* Заголовок профиля */}
      <ProfileHeader user={user} />

      {/* Баланс Sparks */}
      <SparksBalance amount={user.sparks} />

      {/* Ежедневный бонус */}
      {user.dailyBonus && <DailyBonus />}

      {/* Таблица рангов и бонусов */}
      <RanksTable currentRank={user.rank} />

      {/* Статистика */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatsCard
          icon={Gamepad2}
          label="Сыграно раз"
          value={user.gamesCompleted}
          color="text-pf-accent-light"
        />
        <StatsCard
          icon={Star}
          label="Рейтинг"
          value={user.rating}
          color="text-yellow-400"
        />
        <StatsCard
          icon={Library}
          label="В библиотеке"
          value={user.librarySize}
          color="text-cyan-400"
        />
        <StatsCard
          icon={MessageSquare}
          label="Отзывов"
          value={user.reviewsCount}
          color="text-green-400"
        />
      </div>

      {/* Навигация по разделам профиля */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {PROFILE_LINKS.map((link) => {
          const Icon = link.icon;
          const isTransfer = link.href === '/profile/transfer';

          return (
            <Link key={link.href} href={link.href}>
              <div className="steam-card p-4 flex items-center justify-between group">
                <div className="flex items-center gap-3">
                  <div
                    className={`p-2 rounded-lg bg-pf-surface-light ${
                      isTransfer && !canTransfer
                        ? 'text-pf-text-muted'
                        : 'text-pf-accent-light'
                    }`}
                  >
                    <Icon size={20} />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <p
                        className={`font-medium group-hover:text-pf-accent-light transition-colors ${
                          isTransfer && !canTransfer ? 'text-pf-text-muted' : ''
                        }`}
                      >
                        {link.label}
                      </p>
                      {isTransfer && !canTransfer && (
                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-pf-surface-hover text-pf-text-muted border border-pf-border">
                          с ранга Ветеран
                        </span>
                      )}
                      {isTransfer && canTransfer && (
                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-pf-accent/15 text-pf-accent-light border border-pf-accent/20">
                          доступно
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-pf-text-muted">{link.desc}</p>
                  </div>
                </div>
                <ArrowRight
                  size={16}
                  className="text-pf-text-muted group-hover:text-pf-accent-light transition-colors"
                />
              </div>
            </Link>
          );
        })}
      </div>

    </div>
  );
}