'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Save, Key, Trash2, AlertTriangle } from 'lucide-react';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { useAuthStore } from '@/store/useAuthStore';
import { usersAPI } from '@/lib/api';
import toast from 'react-hot-toast';

export default function SettingsPage() {
  const router = useRouter();
  const { user, isAuthenticated, isLoading, fetchProfile, logout } = useAuthStore();

  // Профиль
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [isProfileSaving, setIsProfileSaving] = useState(false);

  // Пароль
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isPasswordSaving, setIsPasswordSaving] = useState(false);

  // Удаление
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [deletePassword, setDeletePassword] = useState('');
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    if (!isLoading && !isAuthenticated) router.push('/login');
  }, [isLoading, isAuthenticated, router]);

  useEffect(() => {
    if (user) {
      setUsername(user.username);
      setEmail(user.email);
    }
  }, [user]);

  if (!user) return null;

  const handleSaveProfile = async () => {
    if (!username.trim() || !email.trim()) {
      toast.error('Заполните все поля');
      return;
    }

    setIsProfileSaving(true);
    try {
      await usersAPI.updateProfile({ username: username.trim(), email: email.trim() });
      toast.success('Профиль обновлён');
      await fetchProfile();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Ошибка сохранения');
    } finally {
      setIsProfileSaving(false);
    }
  };

  const handleChangePassword = async () => {
    if (!currentPassword || !newPassword || !confirmPassword) {
      toast.error('Заполните все поля пароля');
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error('Новые пароли не совпадают');
      return;
    }
    if (newPassword.length < 6) {
      toast.error('Пароль должен быть не менее 6 символов');
      return;
    }

    setIsPasswordSaving(true);
    try {
      await usersAPI.changePassword({ currentPassword, newPassword });
      toast.success('Пароль изменён');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Ошибка смены пароля');
    } finally {
      setIsPasswordSaving(false);
    }
  };

  const handleDeleteAccount = async () => {
    if (!deletePassword) {
      toast.error('Введите пароль для подтверждения');
      return;
    }

    setIsDeleting(true);
    try {
      await usersAPI.deleteAccount({ password: deletePassword });
      toast.success('Аккаунт удалён');
      logout();
      router.push('/');
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Неверный пароль');
    } finally {
      setIsDeleting(false);
    }
  };

  const profileChanged = username !== user.username || email !== user.email;

  return (
    <div className="page-container py-8">
      <Link href="/profile" className="inline-flex items-center gap-2 text-pf-text-muted hover:text-pf-text transition-colors mb-6">
        <ArrowLeft size={16} />
        Назад в профиль
      </Link>

      <h1 className="text-3xl font-bold mb-6">Настройки аккаунта</h1>

      <div className="max-w-lg space-y-6">
        {/* Информация профиля */}
        <div className="steam-card p-6 space-y-4">
          <h2 className="font-semibold text-lg flex items-center gap-2">
            Информация профиля
          </h2>

          <Input
            label="Email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="your@email.com"
          />

          <Input
            label="Имя пользователя"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="Username"
            minLength={3}
            maxLength={20}
          />

          <Button
            onClick={handleSaveProfile}
            isLoading={isProfileSaving}
            disabled={!profileChanged}
            className="gap-2 w-full"
          >
            <Save size={16} />
            Сохранить изменения
          </Button>
        </div>

        {/* Смена пароля */}
        <div className="steam-card p-6 space-y-4">
          <h2 className="font-semibold text-lg flex items-center gap-2">
            <Key size={18} />
            Изменить пароль
          </h2>

          <Input
            label="Текущий пароль"
            type="password"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            placeholder="••••••••"
          />

          <Input
            label="Новый пароль"
            type="password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            placeholder="Минимум 6 символов"
          />

          <Input
            label="Повторите новый пароль"
            type="password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            placeholder="••••••••"
            error={confirmPassword && newPassword !== confirmPassword ? 'Пароли не совпадают' : undefined}
          />

          <Button
            onClick={handleChangePassword}
            isLoading={isPasswordSaving}
            variant="secondary"
            className="gap-2 w-full"
          >
            <Key size={16} />
            Изменить пароль
          </Button>
        </div>

        {/* Опасная зона */}
        <div className="steam-card p-6 space-y-4 border-red-500/20">
          <h2 className="font-semibold text-lg text-pf-negative flex items-center gap-2">
            <AlertTriangle size={18} />
            Опасная зона
          </h2>

          <p className="text-sm text-pf-text-muted">
            Удаление аккаунта — необратимое действие. Все ваши данные, игры, Sparks и история будут удалены навсегда.
          </p>

          <Button
            onClick={() => setIsDeleteOpen(true)}
            variant="danger"
            className="gap-2"
          >
            <Trash2 size={16} />
            Удалить аккаунт
          </Button>
        </div>
      </div>

      {/* Модал удаления */}
      <Modal
        isOpen={isDeleteOpen}
        onClose={() => { setIsDeleteOpen(false); setDeletePassword(''); }}
        title="Удаление аккаунта"
      >
        <div className="space-y-4">
          <div className="p-4 rounded-lg bg-red-500/10 border border-red-500/20">
            <p className="text-sm text-red-300 font-medium mb-1">⚠️ Это действие нельзя отменить!</p>
            <p className="text-sm text-red-200/70">
              Будут удалены: аккаунт, все Sparks ({user.sparks}), библиотека ({user.librarySize} игр), история и отзывы.
            </p>
          </div>

          <Input
            label="Введите пароль для подтверждения"
            type="password"
            value={deletePassword}
            onChange={(e) => setDeletePassword(e.target.value)}
            placeholder="Ваш текущий пароль"
          />

          <div className="flex gap-3">
            <Button variant="secondary" onClick={() => { setIsDeleteOpen(false); setDeletePassword(''); }} className="flex-1">
              Отмена
            </Button>
            <Button
              variant="danger"
              onClick={handleDeleteAccount}
              isLoading={isDeleting}
              disabled={!deletePassword}
              className="flex-1 gap-2"
            >
              <Trash2 size={16} />
              Удалить навсегда
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}