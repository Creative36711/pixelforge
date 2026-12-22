'use client';

import { useEffect, useState } from 'react';
import { useAuthStore } from '@/store/useAuthStore';
import { adminAPI } from '@/lib/api';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { RoleBadge } from '@/components/profile/RoleBadge';
import { RankBadge } from '@/components/profile/RankBadge';
import { UserRole, ROLE_META } from '@/types';
import { Search, Zap, Trophy, Shield, Ban, CheckCircle, Crown } from 'lucide-react';
import { formatSparks } from '@/lib/utils';
import toast from 'react-hot-toast';
import Image from 'next/image';

interface AdminUser {
  id: string;
  username: string;
  email: string;
  role: UserRole;
  rank: string;
  sparks: number;
  rating: number;
  isPremium: boolean;
  premiumUntil: string | null;
  createdAt: string;
  // ✅ Discord поля
  discordId: string | null;
  discordUsername: string | null;
  discordAvatar: string | null;
  _count: { gameResults: number; reviews: number; library: number };
}

const PREMIUM_DURATION_OPTIONS = [
  { months: 1,  label: '1 месяц' },
  { months: 3,  label: '3 месяца' },
  { months: 6,  label: '6 месяцев' },
  { months: 12, label: '12 месяцев' },
];

// ✅ Компонент: аватарка Discord с fallback
function DiscordAvatar({ user }: { user: AdminUser }) {
  if (!user.discordId) return null;

  return (
    <div className="flex items-center gap-1.5 mt-1">
      {user.discordAvatar ? (
        <Image
          src={user.discordAvatar}
          alt={user.discordUsername ?? 'Discord'}
          width={16}
          height={16}
          className="rounded-full flex-shrink-0"
          unoptimized
        />
      ) : (
        // Дефолтная иконка Discord если нет аватарки
        <div className="w-4 h-4 rounded-full bg-indigo-500/30 flex items-center justify-center flex-shrink-0">
          <svg width="10" height="10" viewBox="0 0 71 55" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M60.1045 4.8978C55.5792 2.8214 50.7265 1.2916 45.6527 0.41542C45.5603 0.39851 45.468 0.440769 45.4204 0.525289C44.7963 1.6353 44.105 3.0834 43.6209 4.2216C38.1637 3.4046 32.7345 3.4046 27.3892 4.2216C26.905 3.0581 26.1886 1.6353 25.5617 0.525289C25.5141 0.443589 25.4218 0.40133 25.3294 0.41542C20.2584 1.2888 15.4057 2.8186 10.8776 4.8978C10.8384 4.9147 10.8048 4.9429 10.7825 4.9795C1.57795 18.7309 -0.943561 32.1443 0.293408 45.3914C0.299005 45.4562 0.335386 45.5182 0.385761 45.5576C7.41246 50.6634 14.2099 53.7023 20.8885 55.7626C20.9808 55.791 21.079 55.7568 21.1378 55.6814C22.7655 53.4778 24.2213 51.1487 25.4614 48.6993C25.5234 48.5787 25.4642 48.4356 25.339 48.3874C23.0514 47.4931 20.8742 46.4068 18.7785 45.1783C18.6407 45.0978 18.6294 44.9007 18.7561 44.8061C19.196 44.4797 19.6359 44.1393 20.0559 43.7961C20.1201 43.7426 20.2096 43.7313 20.2838 43.766C32.0881 49.2455 44.7949 49.2455 56.4553 43.766C56.5295 43.7285 56.619 43.7398 56.686 43.7933C57.106 44.1393 57.5459 44.4797 57.9886 44.8061C58.1153 44.9007 58.1068 45.0978 57.969 45.1783C55.8733 46.4293 53.6961 47.4931 51.4057 48.3846C51.2805 48.4328 51.2241 48.5787 51.2861 48.6993C52.5515 51.1458 54.0073 53.475 55.6099 55.6786C55.666 55.7568 55.767 55.791 55.8593 55.7626C62.5659 53.7023 69.3634 50.6634 76.3901 45.5576C76.4433 45.5182 76.4769 45.459 76.4825 45.3942C77.9847 30.1455 74.0278 16.8437 60.1972 4.9823C60.1778 4.9429 60.1437 4.9147 60.1045 4.8978Z" fill="#5865F2"/>
          </svg>
        </div>
      )}
      <span className="text-[10px] text-indigo-400 truncate max-w-[80px]">
        {user.discordUsername}
      </span>
    </div>
  );
}

export default function AdminUsersPage() {
  const { user: currentUser } = useAuthStore();
  const isDeveloper = currentUser?.role === 'DEVELOPER';

  const [users, setUsers] = useState<AdminUser[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  const [selectedUser, setSelectedUser] = useState<AdminUser | null>(null);
  const [modalType, setModalType] = useState<'role' | 'sparks' | 'rating' | 'ban' | 'premium' | null>(null);
  const [inputValue, setInputValue] = useState('');
  const [inputReason, setInputReason] = useState('');
  const [selectedRole, setSelectedRole] = useState<UserRole>('USER');
  const [selectedMonths, setSelectedMonths] = useState<number>(1);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => { loadUsers(); }, [page, search]);

  const loadUsers = async () => {
    setIsLoading(true);
    try {
      const { data } = await adminAPI.getUsers({ page, limit: 20, search: search || undefined });
      setUsers(data.users);
      setTotal(data.total);
    } finally {
      setIsLoading(false);
    }
  };

  const openModal = (user: AdminUser, type: typeof modalType) => {
    setSelectedUser(user);
    setModalType(type);
    setInputValue('');
    setInputReason('');
    setSelectedRole(user.role);
    setSelectedMonths(1);
  };

  const closeModal = () => {
    setSelectedUser(null);
    setModalType(null);
  };

  const handleSubmit = async () => {
    if (!selectedUser || !modalType) return;
    setIsSubmitting(true);

    try {
      if (modalType === 'role') {
        await adminAPI.updateUserRole(selectedUser.id, selectedRole);
        toast.success(`Роль изменена на ${selectedRole}`);
      } else if (modalType === 'premium') {
        const { data } = await adminAPI.grantPremium(selectedUser.id, selectedMonths);
        toast.success(data.message);
      } else if (modalType === 'sparks') {
        const amount = parseInt(inputValue);
        if (isNaN(amount)) { toast.error('Введите число'); return; }
        await adminAPI.adjustSparks(selectedUser.id, amount, inputReason);
        toast.success(`Sparks изменены: ${amount > 0 ? '+' : ''}${amount}`);
      } else if (modalType === 'rating') {
        const amount = parseInt(inputValue);
        if (isNaN(amount)) { toast.error('Введите число'); return; }
        await adminAPI.adjustRating(selectedUser.id, amount, inputReason);
        toast.success(`Рейтинг изменён на ${amount > 0 ? '+' : ''}${amount}`);
      } else if (modalType === 'ban') {
        if (selectedUser.role === 'BANNED') {
          await adminAPI.unbanUser(selectedUser.id);
          toast.success(`${selectedUser.username} разблокирован`);
        } else {
          await adminAPI.banUser(selectedUser.id, inputReason || undefined);
          toast.success(`${selectedUser.username} заблокирован`);
        }
      }
      closeModal();
      loadUsers();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Ошибка');
    } finally {
      setIsSubmitting(false);
    }
  };

  const availableRoles = (Object.keys(ROLE_META) as UserRole[]).filter(r => r !== 'BANNED');

  // Статистика Discord привязок
  const discordLinkedCount = users.filter(u => u.discordId).length;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-black">Пользователи</h1>
        <p className="text-pf-text-muted mt-1">
          Всего: {total}
          {discordLinkedCount > 0 && (
            <span className="ml-3 text-indigo-400">
              · {discordLinkedCount} с Discord на этой странице
            </span>
          )}
        </p>
      </div>

      <div className="relative max-w-md">
        <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-pf-text-muted" />
        <input
          type="text"
          value={search}
          onChange={(e) => { setSearch(e.target.value); setPage(1); }}
          placeholder="Поиск по имени или email..."
          className="steam-input pl-10"
        />
      </div>

      <div className="steam-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="border-b border-pf-border bg-pf-surface-light">
              <tr>
                <th className="text-left px-4 py-3 text-xs text-pf-text-muted font-medium">Игрок</th>
                <th className="text-left px-4 py-3 text-xs text-pf-text-muted font-medium">Роль</th>
                <th className="text-left px-4 py-3 text-xs text-pf-text-muted font-medium">Premium</th>
                <th className="text-left px-4 py-3 text-xs text-pf-text-muted font-medium">Sparks</th>
                <th className="text-left px-4 py-3 text-xs text-pf-text-muted font-medium">Рейтинг</th>
                <th className="text-left px-4 py-3 text-xs text-pf-text-muted font-medium">Статистика</th>
                <th className="text-left px-4 py-3 text-xs text-pf-text-muted font-medium">Действия</th>
              </tr>
            </thead>
            <tbody>
              {users.map((user) => {
                const premiumExpired = user.isPremium && user.premiumUntil && new Date(user.premiumUntil) < new Date();
                const premiumActive = user.isPremium && user.premiumUntil && new Date(user.premiumUntil) > new Date();

                return (
                  <tr
                    key={user.id}
                    className={`border-b border-pf-border/50 hover:bg-pf-surface-light/50 transition-colors ${
                      user.role === 'BANNED' ? 'opacity-60' : ''
                    }`}
                  >
                    {/* ─── Игрок ─────────────────────────────────────── */}
                    <td className="px-4 py-3">
                      <div className="flex items-start gap-2">
                        {/* Аватарка Discord (если привязан) */}
                        {user.discordAvatar ? (
                          <Image
                            src={user.discordAvatar}
                            alt={user.username}
                            width={32}
                            height={32}
                            className="rounded-full flex-shrink-0 mt-0.5"
                            unoptimized
                          />
                        ) : (
                          <div className="w-8 h-8 rounded-full bg-pf-surface-hover flex items-center justify-center flex-shrink-0 mt-0.5 text-xs font-bold text-pf-text-muted">
                            {user.username[0]?.toUpperCase()}
                          </div>
                        )}
                        <div className="min-w-0">
                          <p className="font-medium text-sm flex items-center gap-2 flex-wrap">
                            {user.username}
                            {user.role === 'BANNED' && (
                              <span className="text-xs text-red-400 font-normal">🚫</span>
                            )}
                          </p>
                          <p className="text-xs text-pf-text-muted truncate max-w-[140px]">{user.email}</p>
                          <RankBadge rank={user.rank} size="sm" showIcon={false} />
                          {/* ✅ Discord ник */}
                          <DiscordAvatar user={user} />
                        </div>
                      </div>
                    </td>

                    {/* ─── Роль ──────────────────────────────────────── */}
                    <td className="px-4 py-3">
                      {user.role === 'USER' ? (
                        <span className="text-xs text-pf-text-muted">Игрок</span>
                      ) : (
                        <RoleBadge role={user.role} size="sm" />
                      )}
                    </td>

                    {/* ─── Premium ───────────────────────────────────── */}
                    <td className="px-4 py-3">
                      {premiumActive ? (
                        <div>
                          <div className="flex items-center gap-1">
                            <Crown size={12} className="text-amber-400" />
                            <span className="text-xs text-amber-400 font-medium">Активен</span>
                          </div>
                          <p className="text-[10px] text-pf-text-muted mt-0.5">
                            до {new Date(user.premiumUntil!).toLocaleDateString('ru-RU', {
                              day: 'numeric', month: 'short', year: '2-digit',
                            })}
                          </p>
                        </div>
                      ) : premiumExpired ? (
                        <span className="text-xs text-red-400/70">Истёк</span>
                      ) : (
                        <span className="text-xs text-pf-text-muted/50">—</span>
                      )}
                    </td>

                    {/* ─── Sparks ────────────────────────────────────── */}
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1">
                        <Zap size={12} className="text-pf-spark" />
                        <span className="text-sm font-bold text-pf-spark">{formatSparks(user.sparks)}</span>
                      </div>
                    </td>

                    {/* ─── Рейтинг ───────────────────────────────────── */}
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1">
                        <Trophy size={12} className="text-yellow-400" />
                        <span className="text-sm font-bold text-yellow-400">{user.rating}</span>
                      </div>
                    </td>

                    {/* ─── Статистика ────────────────────────────────── */}
                    <td className="px-4 py-3">
                      <div className="text-xs text-pf-text-muted space-y-0.5">
                        <p>🎮 {user._count.gameResults}</p>
                        <p>📚 {user._count.library}</p>
                        <p>💬 {user._count.reviews}</p>
                      </div>
                    </td>

                    {/* ─── Действия ──────────────────────────────────── */}
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1">
                        {user.role !== 'DEVELOPER' && (
                          <button
                            onClick={() => openModal(user, 'ban')}
                            className={`p-1.5 rounded hover:bg-pf-surface-hover transition-colors ${
                              user.role === 'BANNED'
                                ? 'text-green-400/70 hover:text-green-400'
                                : 'text-red-400/70 hover:text-red-400'
                            }`}
                            title={user.role === 'BANNED' ? 'Разблокировать' : 'Заблокировать'}
                          >
                            {user.role === 'BANNED' ? <CheckCircle size={14} /> : <Ban size={14} />}
                          </button>
                        )}

                        {isDeveloper && user.role !== 'BANNED' && (
                          <>
                            <button
                              onClick={() => openModal(user, 'premium')}
                              className="p-1.5 rounded hover:bg-pf-surface-hover transition-colors text-amber-400/70 hover:text-amber-400"
                              title="Выдать Premium"
                            >
                              <Crown size={14} />
                            </button>
                            <button
                              onClick={() => openModal(user, 'role')}
                              className="p-1.5 rounded hover:bg-pf-surface-hover transition-colors text-pf-text-muted hover:text-pf-text"
                              title="Изменить роль"
                            >
                              <Shield size={14} />
                            </button>
                            <button
                              onClick={() => openModal(user, 'sparks')}
                              className="p-1.5 rounded hover:bg-pf-surface-hover transition-colors text-pf-spark/70 hover:text-pf-spark"
                              title="Изменить Sparks"
                            >
                              <Zap size={14} />
                            </button>
                            <button
                              onClick={() => openModal(user, 'rating')}
                              className="p-1.5 rounded hover:bg-pf-surface-hover transition-colors text-yellow-400/70 hover:text-yellow-400"
                              title="Изменить рейтинг"
                            >
                              <Trophy size={14} />
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          {/* Пустое состояние */}
          {!isLoading && users.length === 0 && (
            <div className="text-center py-12 text-pf-text-muted text-sm">
              Пользователи не найдены
            </div>
          )}
        </div>

        <div className="flex items-center justify-between px-4 py-3 border-t border-pf-border">
          <span className="text-xs text-pf-text-muted">
            Страница {page} из {Math.max(1, Math.ceil(total / 20))}
          </span>
          <div className="flex gap-2">
            <Button variant="secondary" size="sm" disabled={page <= 1} onClick={() => setPage(p => p - 1)}>
              Назад
            </Button>
            <Button variant="secondary" size="sm" disabled={page >= Math.ceil(total / 20)} onClick={() => setPage(p => p + 1)}>
              Далее
            </Button>
          </div>
        </div>
      </div>

      {/* ─── Модальные окна ─────────────────────────────────── */}
      <Modal
        isOpen={!!modalType}
        onClose={closeModal}
        title={
          modalType === 'premium' ? `👑 Premium: ${selectedUser?.username}` :
          modalType === 'role'    ? `Роль: ${selectedUser?.username}` :
          modalType === 'sparks'  ? `Sparks: ${selectedUser?.username}` :
          modalType === 'rating'  ? `Рейтинг: ${selectedUser?.username}` :
          selectedUser?.role === 'BANNED'
            ? `Разблокировать: ${selectedUser?.username}`
            : `Заблокировать: ${selectedUser?.username}`
        }
      >
        {/* Premium */}
        {modalType === 'premium' && (
          <div className="space-y-4">
            {/* Шапка с Discord пользователя */}
            {selectedUser?.discordId && (
              <div className="flex items-center gap-2 p-2 rounded-lg bg-indigo-500/10 border border-indigo-500/20">
                {selectedUser.discordAvatar && (
                  <Image
                    src={selectedUser.discordAvatar}
                    alt={selectedUser.discordUsername ?? ''}
                    width={20}
                    height={20}
                    className="rounded-full"
                    unoptimized
                  />
                )}
                <span className="text-xs text-indigo-400">
                  Discord: {selectedUser.discordUsername}
                </span>
              </div>
            )}

            {selectedUser?.isPremium && selectedUser.premiumUntil && (
              <div className="p-3 rounded-lg bg-amber-500/10 border border-amber-500/20">
                <p className="text-sm text-amber-300 flex items-center gap-2">
                  <Crown size={14} />
                  Premium активен до{' '}
                  <strong>
                    {new Date(selectedUser.premiumUntil).toLocaleDateString('ru-RU', {
                      day: 'numeric', month: 'long', year: 'numeric',
                    })}
                  </strong>
                </p>
                <p className="text-xs text-amber-400/70 mt-1">
                  Выбранный срок будет добавлен к текущей дате истечения
                </p>
              </div>
            )}

            <p className="text-sm text-pf-text-muted">Выберите срок подписки:</p>

            <div className="grid grid-cols-2 gap-2">
              {PREMIUM_DURATION_OPTIONS.map((opt) => (
                <button
                  key={opt.months}
                  onClick={() => setSelectedMonths(opt.months)}
                  className={`p-3 rounded-lg border text-left transition-all ${
                    selectedMonths === opt.months
                      ? 'border-amber-500 bg-amber-500/10'
                      : 'border-pf-border hover:border-pf-border-light'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <Crown
                      size={14}
                      className={selectedMonths === opt.months ? 'text-amber-400' : 'text-pf-text-muted'}
                    />
                    <span className={`font-medium text-sm ${selectedMonths === opt.months ? 'text-amber-300' : ''}`}>
                      {opt.label}
                    </span>
                  </div>
                  <p className="text-xs text-pf-text-muted mt-1">Бесплатно (от админа)</p>
                </button>
              ))}
            </div>

            {selectedUser && (
              <div className="p-3 rounded-lg bg-pf-surface-light border border-pf-border text-xs text-pf-text-muted">
                <p>
                  Premium будет активен до:{' '}
                  <span className="text-amber-300 font-medium">
                    {(() => {
                      const now = new Date();
                      const base = selectedUser.premiumUntil && new Date(selectedUser.premiumUntil) > now
                        ? new Date(selectedUser.premiumUntil)
                        : now;
                      const until = new Date(base);
                      until.setMonth(until.getMonth() + selectedMonths);
                      return until.toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' });
                    })()}
                  </span>
                </p>
              </div>
            )}

            <div className="flex gap-3">
              <Button variant="secondary" onClick={closeModal} className="flex-1">Отмена</Button>
              <Button
                onClick={handleSubmit}
                isLoading={isSubmitting}
                className="flex-1 gap-2 bg-amber-500 hover:bg-amber-600 text-white"
              >
                <Crown size={14} />
                Выдать Premium
              </Button>
            </div>
          </div>
        )}

        {/* Бан */}
        {modalType === 'ban' && (
          <div className="space-y-4">
            {selectedUser?.role === 'BANNED' ? (
              <div className="p-4 rounded-lg bg-green-500/10 border border-green-500/20">
                <p className="text-sm text-green-300">
                  Пользователь <strong>{selectedUser.username}</strong> будет разблокирован и получит роль «Игрок».
                </p>
              </div>
            ) : (
              <>
                <div className="p-4 rounded-lg bg-red-500/10 border border-red-500/20">
                  <p className="text-sm text-red-300">
                    Пользователь <strong>{selectedUser?.username}</strong> будет заблокирован.
                  </p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-pf-text-secondary mb-1.5">
                    Причина (необязательно)
                  </label>
                  <input
                    type="text"
                    value={inputReason}
                    onChange={(e) => setInputReason(e.target.value)}
                    placeholder="Нарушение правил платформы"
                    className="steam-input"
                  />
                </div>
              </>
            )}
            <div className="flex gap-3">
              <Button variant="secondary" onClick={closeModal} className="flex-1">Отмена</Button>
              <Button
                onClick={handleSubmit}
                isLoading={isSubmitting}
                variant={selectedUser?.role === 'BANNED' ? 'primary' : 'danger'}
                className="flex-1"
              >
                {selectedUser?.role === 'BANNED' ? 'Разблокировать' : 'Заблокировать'}
              </Button>
            </div>
          </div>
        )}

        {/* Роль */}
        {modalType === 'role' && (
          <div className="space-y-4">
            <p className="text-sm text-pf-text-muted">
              Текущая роль: <strong>{selectedUser?.role}</strong>
            </p>
            <div className="p-3 rounded-lg bg-amber-500/10 border border-amber-500/20 text-xs text-amber-300">
              ⚠️ Для выдачи Premium на срок используйте кнопку 👑, а не смену роли
            </div>
            <div className="grid grid-cols-1 gap-2">
              {availableRoles.map((role) => {
                const meta = ROLE_META[role];
                return (
                  <button
                    key={role}
                    onClick={() => setSelectedRole(role)}
                    className={`flex items-center gap-3 p-3 rounded-lg border transition-all text-left ${
                      selectedRole === role
                        ? 'border-pf-accent bg-pf-accent/10'
                        : 'border-pf-border hover:border-pf-border-light'
                    }`}
                  >
                    <span className="text-xl">{meta.icon}</span>
                    <div>
                      <p className={`font-medium text-sm ${meta.color}`}>{meta.label}</p>
                      <p className="text-xs text-pf-text-muted">
                        {role === 'USER' && 'Стандартный функционал'}
                        {role === 'PREMIUM' && 'Перманентно (без срока!)'}
                        {role === 'TESTER' && 'Все игры'}
                        {role === 'MODERATOR' && 'Все игры + панель управления'}
                        {role === 'DEVELOPER' && 'Полный доступ'}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
            <Button onClick={handleSubmit} isLoading={isSubmitting} className="w-full">Сохранить</Button>
          </div>
        )}

        {/* Sparks / Rating */}
        {(modalType === 'sparks' || modalType === 'rating') && (
          <div className="space-y-4">
            <p className="text-sm text-pf-text-muted">
              Текущее: <strong>{modalType === 'sparks' ? selectedUser?.sparks : selectedUser?.rating}</strong>
            </p>
            <div>
              <label className="block text-sm font-medium text-pf-text-secondary mb-1.5">
                Изменение (+ или -)
              </label>
              <input
                type="number"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                placeholder="Например: 100 или -50"
                className="steam-input"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-pf-text-secondary mb-1.5">Причина</label>
              <input
                type="text"
                value={inputReason}
                onChange={(e) => setInputReason(e.target.value)}
                placeholder="Описание"
                className="steam-input"
              />
            </div>
            <Button onClick={handleSubmit} isLoading={isSubmitting} className="w-full">Применить</Button>
          </div>
        )}
      </Modal>
    </div>
  );
}