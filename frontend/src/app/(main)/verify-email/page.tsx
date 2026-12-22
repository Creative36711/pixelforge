'use client';

import { Suspense } from 'react';
import { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { CheckCircle, XCircle, Loader2 } from 'lucide-react';
import { Logo } from '@/components/common/Logo';
import { Button } from '@/components/ui/Button';
import { authAPI } from '@/lib/api';

type Status = 'loading' | 'success' | 'error';

// ✅ Выносим логику в отдельный компонент
function VerifyEmailContent() {
  const searchParams = useSearchParams();
  const token = searchParams.get('token');
  const [status, setStatus] = useState<Status>('loading');
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (!token) {
      setStatus('error');
      setMessage('Токен не найден. Ссылка повреждена.');
      return;
    }

    authAPI.verifyEmail(token)
      .then((res) => {
        setStatus('success');
        setMessage(res.data.message || 'Email успешно подтверждён!');
      })
      .catch((err) => {
        setStatus('error');
        setMessage(
          err.response?.data?.message ||
          'Ссылка недействительна или истекла. Запросите новое письмо.',
        );
      });
  }, [token]);

  return (
    <div className="steam-card p-10 space-y-6">
      {status === 'loading' && (
        <>
          <div className="flex justify-center">
            <Loader2 size={48} className="text-pf-accent animate-spin" />
          </div>
          <h1 className="text-xl font-bold">Проверяем ссылку...</h1>
          <p className="text-pf-text-muted">Подождите несколько секунд</p>
        </>
      )}

      {status === 'success' && (
        <>
          <div className="flex justify-center">
            <div className="w-16 h-16 rounded-full bg-green-500/20 flex items-center justify-center">
              <CheckCircle size={36} className="text-green-400" />
            </div>
          </div>
          <h1 className="text-2xl font-bold">Email подтверждён!</h1>
          <p className="text-pf-text-muted">{message}</p>
          <Link href="/login">
            <Button className="w-full" size="lg">Войти в аккаунт</Button>
          </Link>
        </>
      )}

      {status === 'error' && (
        <>
          <div className="flex justify-center">
            <div className="w-16 h-16 rounded-full bg-red-500/20 flex items-center justify-center">
              <XCircle size={36} className="text-red-400" />
            </div>
          </div>
          <h1 className="text-2xl font-bold">Ссылка не работает</h1>
          <p className="text-pf-text-muted">{message}</p>
          <div className="flex flex-col gap-3">
            <Link href="/register">
              <Button variant="secondary" className="w-full">Зарегистрироваться заново</Button>
            </Link>
            <Link href="/login">
              <Button variant="ghost" className="w-full">Войти</Button>
            </Link>
          </div>
        </>
      )}
    </div>
  );
}

// ✅ Оборачиваем в Suspense
export default function VerifyEmailPage() {
  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4">
      <div className="w-full max-w-md text-center">
        <div className="flex justify-center mb-8">
          <Logo size="lg" />
        </div>
        <Suspense fallback={
          <div className="steam-card p-10">
            <Loader2 size={48} className="text-pf-accent animate-spin mx-auto" />
          </div>
        }>
          <VerifyEmailContent />
        </Suspense>
      </div>
    </div>
  );
}