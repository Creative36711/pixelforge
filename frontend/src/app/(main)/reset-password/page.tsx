'use client';

import { Suspense } from 'react';
import { useState } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { Lock, CheckCircle, XCircle, Loader2 } from 'lucide-react';
import { Logo } from '@/components/common/Logo';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { authAPI } from '@/lib/api';
import toast from 'react-hot-toast';

// ✅ Выносим логику в отдельный компонент
function ResetPasswordContent() {
  const searchParams = useSearchParams();
  const token = searchParams.get('token');

  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [tokenError, setTokenError] = useState(false);

  if (!token) {
    return (
      <div className="text-center steam-card p-10 space-y-5">
        <div className="flex justify-center">
          <div className="w-16 h-16 rounded-full bg-red-500/20 flex items-center justify-center">
            <XCircle size={36} className="text-red-400" />
          </div>
        </div>
        <h1 className="text-xl font-bold">Недействительная ссылка</h1>
        <p className="text-pf-text-muted">Перейдите по ссылке из письма.</p>
        <Link href="/forgot-password">
          <Button className="w-full">Запросить новую ссылку</Button>
        </Link>
      </div>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (newPassword !== confirmPassword) {
      toast.error('Пароли не совпадают');
      return;
    }

    if (newPassword.length < 6) {
      toast.error('Пароль должен быть минимум 6 символов');
      return;
    }

    setIsLoading(true);

    try {
      await authAPI.resetPassword(token, newPassword);
      setSuccess(true);
    } catch (error: any) {
      const msg = error.response?.data?.message || 'Ошибка сброса пароля';
      if (error.response?.status === 400) {
        setTokenError(true);
      }
      toast.error(msg);
    } finally {
      setIsLoading(false);
    }
  };

  if (success) {
    return (
      <div className="text-center steam-card p-10 space-y-5">
        <div className="flex justify-center">
          <div className="w-16 h-16 rounded-full bg-green-500/20 flex items-center justify-center">
            <CheckCircle size={36} className="text-green-400" />
          </div>
        </div>
        <h1 className="text-2xl font-bold">Пароль изменён!</h1>
        <p className="text-pf-text-muted">Теперь вы можете войти с новым паролем.</p>
        <Link href="/login">
          <Button className="w-full" size="lg">Войти в аккаунт</Button>
        </Link>
      </div>
    );
  }

  if (tokenError) {
    return (
      <div className="text-center steam-card p-10 space-y-5">
        <div className="flex justify-center">
          <div className="w-16 h-16 rounded-full bg-red-500/20 flex items-center justify-center">
            <XCircle size={36} className="text-red-400" />
          </div>
        </div>
        <h1 className="text-xl font-bold">Ссылка истекла</h1>
        <p className="text-pf-text-muted">Ссылка недействительна или истекла (1 час). Запросите новую.</p>
        <Link href="/forgot-password">
          <Button className="w-full">Запросить новую ссылку</Button>
        </Link>
      </div>
    );
  }

  return (
    <>
      <div className="text-center mb-8">
        <div className="flex justify-center mb-4">
          <Logo size="lg" />
        </div>
        <h1 className="text-2xl font-bold">Новый пароль</h1>
        <p className="text-pf-text-muted mt-1">Придумайте надёжный пароль</p>
      </div>

      <form onSubmit={handleSubmit} className="steam-card p-8 space-y-5">
        <Input
          label="Новый пароль"
          type="password"
          value={newPassword}
          onChange={(e) => setNewPassword(e.target.value)}
          placeholder="Минимум 6 символов"
          icon={<Lock size={18} />}
          minLength={6}
          required
        />
        <Input
          label="Повторите пароль"
          type="password"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          placeholder="Повторите пароль"
          icon={<Lock size={18} />}
          minLength={6}
          required
        />
        <Button type="submit" isLoading={isLoading} className="w-full" size="lg">
          Сохранить пароль
        </Button>
      </form>
    </>
  );
}

// ✅ Оборачиваем в Suspense
export default function ResetPasswordPage() {
  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        <Suspense fallback={
          <div className="flex justify-center py-20">
            <Loader2 size={48} className="text-pf-accent animate-spin" />
          </div>
        }>
          <ResetPasswordContent />
        </Suspense>
      </div>
    </div>
  );
}