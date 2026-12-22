'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Mail, Send, CheckCircle } from 'lucide-react';
import { Logo } from '@/components/common/Logo';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { authAPI } from '@/lib/api';
import toast from 'react-hot-toast';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      await authAPI.forgotPassword(email);
      setSent(true);
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Ошибка. Попробуйте позже.');
    } finally {
      setIsLoading(false);
    }
  };

  // ─── Экран после отправки ────────────────────────────────
  if (sent) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center px-4">
        <div className="w-full max-w-md text-center">
          <div className="steam-card p-10 space-y-5">
            <div className="flex justify-center">
              <div className="w-16 h-16 rounded-full bg-blue-500/20 flex items-center justify-center">
                <CheckCircle size={36} className="text-blue-400" />
              </div>
            </div>
            <h1 className="text-2xl font-bold">Письмо отправлено!</h1>
            <p className="text-pf-text-muted leading-relaxed">
              Если аккаунт с адресом <strong className="text-pf-text">{email}</strong> существует,
              вы получите письмо со ссылкой для сброса пароля.
            </p>
            <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-lg p-4 text-sm text-yellow-300 text-left">
              📬 Не пришло? Проверьте папку <strong>Спам</strong>. Ссылка действует <strong>1 час</strong>.
            </div>
            <Link href="/login">
              <Button variant="secondary" className="w-full">Вернуться ко входу</Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // ─── Форма запроса ───────────────────────────────────────
  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="flex justify-center mb-4">
            <Logo size="lg" />
          </div>
          <h1 className="text-2xl font-bold">Забыли пароль?</h1>
          <p className="text-pf-text-muted mt-1">
            Введите email — мы пришлём ссылку для сброса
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

          <Button type="submit" isLoading={isLoading} className="w-full gap-2" size="lg">
            <Send size={18} />
            Отправить ссылку
          </Button>
        </form>

        <p className="text-center text-sm text-pf-text-muted mt-6">
          Вспомнили пароль?{' '}
          <Link href="/login" className="text-pf-accent-light hover:text-pf-accent transition-colors">
            Войти
          </Link>
        </p>
      </div>
    </div>
  );
}