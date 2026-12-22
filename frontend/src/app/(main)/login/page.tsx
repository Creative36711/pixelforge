'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Mail, Lock, LogIn } from 'lucide-react';
import { Logo } from '@/components/common/Logo';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { useAuthStore } from '@/store/useAuthStore';
import { authAPI } from '@/lib/api';
import toast from 'react-hot-toast';

export default function LoginPage() {
  const router = useRouter();
  const { login } = useAuthStore();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  // ✅ Состояние "email не подтверждён"
  const [emailNotVerified, setEmailNotVerified] = useState(false);
  const [resendLoading, setResendLoading] = useState(false);
  const [resendSent, setResendSent] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setEmailNotVerified(false);

    try {
      await login(email, password);
      toast.success('Добро пожаловать!');
      router.push('/profile');
    } catch (error: any) {
      const errorData = error.response?.data;
      const msg = errorData?.message || 'Ошибка входа';

      // ✅ Обрабатываем специфичную ошибку "email не подтверждён"
      if (errorData?.error === 'EMAIL_NOT_VERIFIED') {
        setEmailNotVerified(true);
        toast.error('Подтвердите email для входа');
      } else {
        toast.error(Array.isArray(msg) ? msg.join(', ') : msg);
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleResend = async () => {
    if (!email) {
      toast.error('Введите email в поле выше');
      return;
    }
    setResendLoading(true);
    try {
      await authAPI.resendVerification(email);
      setResendSent(true);
      toast.success('Письмо отправлено! Проверьте почту.');
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Ошибка отправки');
    } finally {
      setResendLoading(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="flex justify-center mb-4">
            <Logo size="lg" />
          </div>
          <h1 className="text-2xl font-bold">Войти в аккаунт</h1>
          <p className="text-pf-text-muted mt-1">Продолжайте своё приключение</p>
        </div>

        <form onSubmit={handleSubmit} className="steam-card p-8 space-y-5">
          <Input
            label="Email"
            type="email"
            value={email}
            onChange={(e) => { setEmail(e.target.value); setEmailNotVerified(false); }}
            placeholder="player@example.com"
            icon={<Mail size={18} />}
            required
          />

          <div className="space-y-1">
            <Input
              label="Пароль"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              icon={<Lock size={18} />}
              required
            />
            {/* ✅ Ссылка "Забыли пароль?" */}
            <div className="flex justify-end">
              <Link
                href="/forgot-password"
                className="text-xs text-pf-text-muted hover:text-pf-accent-light transition-colors"
              >
                Забыли пароль?
              </Link>
            </div>
          </div>

          {/* ✅ Блок "Email не подтверждён" */}
          {emailNotVerified && (
            <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-lg p-4 space-y-3">
              <p className="text-sm text-yellow-300">
                📬 Ваш email ещё не подтверждён. Проверьте почту или запросите новое письмо.
              </p>
              <Button
                type="button"
                variant="secondary"
                size="sm"
                className="w-full"
                onClick={handleResend}
                isLoading={resendLoading}
                disabled={resendSent}
              >
                {resendSent ? '✅ Письмо отправлено' : '📨 Отправить письмо повторно'}
              </Button>
            </div>
          )}

          <Button type="submit" isLoading={isLoading} className="w-full gap-2" size="lg">
            <LogIn size={18} />
            Войти
          </Button>
        </form>

        <p className="text-center text-sm text-pf-text-muted mt-6">
          Нет аккаунта?{' '}
          <Link href="/register" className="text-pf-accent-light hover:text-pf-accent transition-colors">
            Зарегистрироваться
          </Link>
        </p>
      </div>
    </div>
  );
}