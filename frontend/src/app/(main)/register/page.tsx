'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Mail, Lock, User, UserPlus, CheckCircle } from 'lucide-react';
import { Logo } from '@/components/common/Logo';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { authAPI } from '@/lib/api';
import toast from 'react-hot-toast';

export default function RegisterPage() {
  const [email, setEmail] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  // ✅ Состояние после успешной регистрации
  const [registered, setRegistered] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      await authAPI.register({ email, username, password });
      // ✅ Не редиректим — показываем экран "проверьте почту"
      setRegistered(true);
    } catch (error: any) {
      const msg = error.response?.data?.message || 'Ошибка регистрации';
      toast.error(Array.isArray(msg) ? msg.join(', ') : msg);
    } finally {
      setIsLoading(false);
    }
  };

  // ─── Экран "Проверьте почту" ─────────────────────────────
  if (registered) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center px-4">
        <div className="w-full max-w-md text-center">
          <div className="steam-card p-10 space-y-5">
            <div className="flex justify-center">
              <div className="w-16 h-16 rounded-full bg-green-500/20 flex items-center justify-center">
                <CheckCircle size={36} className="text-green-400" />
              </div>
            </div>

            <h1 className="text-2xl font-bold">Проверьте почту!</h1>

            <p className="text-pf-text-muted leading-relaxed">
              Мы отправили письмо с подтверждением на{' '}
              <strong className="text-pf-text">{email}</strong>.
              <br />
              Перейдите по ссылке в письме, чтобы активировать аккаунт.
            </p>

            <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-lg p-4 text-sm text-yellow-300 text-left">
              📬 Не пришло письмо? Проверьте папку <strong>Спам</strong> или нажмите кнопку ниже.
            </div>

            <ResendButton email={email} />

            <p className="text-sm text-pf-text-muted pt-2">
              Уже подтвердили?{' '}
              <Link href="/login" className="text-pf-accent-light hover:text-pf-accent transition-colors">
                Войти
              </Link>
            </p>
          </div>
        </div>
      </div>
    );
  }

  // ─── Форма регистрации ───────────────────────────────────
  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="flex justify-center mb-4">
            <Logo size="lg" />
          </div>
          <h1 className="text-2xl font-bold">Создать аккаунт</h1>
          <p className="text-pf-text-muted mt-1">
            Начните своё приключение на Pixelforge
          </p>
        </div>

        <form onSubmit={handleSubmit} className="steam-card p-8 space-y-5">
          <Input
            label="Email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="player@example.com"
            icon={<Mail size={18} />}
            required
          />
          <Input
            label="Имя пользователя"
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="CoolPlayer"
            icon={<User size={18} />}
            minLength={3}
            maxLength={20}
            required
          />
          <Input
            label="Пароль"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Минимум 6 символов"
            icon={<Lock size={18} />}
            minLength={6}
            required
          />
          <Button type="submit" isLoading={isLoading} className="w-full gap-2" size="lg">
            <UserPlus size={18} />
            Зарегистрироваться
          </Button>
        </form>

        <p className="text-center text-sm text-pf-text-muted mt-6">
          Уже есть аккаунт?{' '}
          <Link href="/login" className="text-pf-accent-light hover:text-pf-accent transition-colors">
            Войти
          </Link>
        </p>
      </div>
    </div>
  );
}

// ─── Кнопка повторной отправки письма ───────────────────────
function ResendButton({ email }: { email: string }) {
  const [sent, setSent] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleResend = async () => {
    setIsLoading(true);
    try {
      await authAPI.resendVerification(email);
      setSent(true);
      toast.success('Письмо отправлено повторно!');
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Ошибка отправки');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Button
      type="button"
      variant="secondary"
      className="w-full"
      onClick={handleResend}
      isLoading={isLoading}
      disabled={sent}
    >
      {sent ? '✅ Письмо отправлено' : '📨 Отправить письмо повторно'}
    </Button>
  );
}