'use client';

import { CheckCircle, Zap, Crown, Store } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Suspense } from 'react';

// ─── Контент в зависимости от типа ───────────────────────────────────────────

function PaymentSuccessContent() {
  const searchParams = useSearchParams();
  const type    = searchParams.get('type');     // 'sparks' | 'premium' | null
  const amount  = searchParams.get('amount');   // для sparks — кол-во Sparks
  const months  = searchParams.get('months');   // для premium — кол-во месяцев

  const isPremium = type === 'premium';

  // ── Тексты ────────────────────────────────────────────────────────────────
  const title = isPremium
    ? 'Premium активирован!'
    : 'Оплата прошла!';

  const subtitle = isPremium
    ? `Ваша подписка Premium${months ? ` на ${monthLabel(months)}` : ''} успешно оформлена.`
    : amount
      ? `${Number(amount).toLocaleString('ru-RU')} Sparks будут зачислены на ваш баланс в течение нескольких секунд.`
      : 'Sparks будут зачислены на ваш баланс в течение нескольких секунд.';

  const hint = isPremium
    ? 'Если статус Premium ещё не отображается — обновите страницу профиля через минуту.'
    : 'Если баланс не обновился — обновите страницу профиля через минуту.';

  return (
    <div className="page-container py-16 flex flex-col items-center text-center max-w-lg mx-auto">

      {/* Иконка */}
      <div className={`mb-6 p-4 rounded-2xl ${isPremium ? 'bg-amber-500/15' : 'bg-green-500/15'}`}>
        {isPremium ? (
          <Crown size={56} className="text-amber-400" />
        ) : (
          <CheckCircle size={56} className="text-green-400" />
        )}
      </div>

      {/* Заголовок */}
      <h1 className="text-3xl font-bold mb-3">{title}</h1>

      {/* Описание */}
      <p className="text-pf-text-muted mb-2 text-lg">{subtitle}</p>

      {/* Подсказка */}
      <p className="text-pf-text-muted text-sm mb-8">{hint}</p>

      {/* Что получили — бейджи */}
      {isPremium && (
        <div className="w-full mb-8 p-4 rounded-xl bg-amber-500/10 border border-amber-500/25 space-y-2 text-sm text-left">
          <p className="font-semibold text-amber-300 mb-3">✅ Что теперь доступно:</p>
          <p className="text-pf-text-muted">⭐ Значок Premium в профиле</p>
          <p className="text-pf-text-muted">🎮 Доступ ко всем платным играм без покупки</p>
          <p className="text-pf-text-muted">⚡ Ежедневный бонус Sparks ×1.5</p>
          <p className="text-pf-text-muted">🚀 Ранний доступ к новым играм</p>
        </div>
      )}

      {!isPremium && amount && (
        <div className="w-full mb-8 p-4 rounded-xl bg-pf-spark/10 border border-pf-spark/25 flex items-center justify-center gap-3">
          <Zap size={24} className="text-pf-spark" />
          <span className="text-xl font-bold text-pf-spark">
            +{Number(amount).toLocaleString('ru-RU')} Sparks
          </span>
        </div>
      )}

      {/* Кнопки */}
      <div className="flex gap-4 flex-wrap justify-center">
        <Link href="/profile">
          <Button
            variant={isPremium ? 'secondary' : 'spark'}
            className={`gap-2 ${isPremium ? 'bg-amber-500 hover:bg-amber-600 text-white' : ''}`}
          >
            {isPremium ? <Crown size={16} /> : <Zap size={16} />}
            Мой профиль
          </Button>
        </Link>

        {isPremium ? (
          <Link href="/store">
            <Button variant="secondary" className="gap-2">
              <Store size={16} />
              В магазин игр
            </Button>
          </Link>
        ) : (
          <>
            <Link href="/store">
              <Button variant="secondary" className="gap-2">
                <Store size={16} />
                В магазин игр
              </Button>
            </Link>
            <Link href="/premium">
              <Button variant="secondary" className="gap-2">
                <Crown size={16} />
                Premium
              </Button>
            </Link>
          </>
        )}
      </div>
    </div>
  );
}

// ─── Хелпер: название месяца ─────────────────────────────────────────────────
function monthLabel(months: string): string {
  const n = Number(months);
  const labels: Record<number, string> = {
    1: '1 месяц',
    3: '3 месяца',
    6: '6 месяцев',
    12: '12 месяцев (год)',
  };
  return labels[n] ?? `${n} мес.`;
}

// ─── Page (обёртка с Suspense для useSearchParams) ───────────────────────────
export default function PaymentSuccessPage() {
  return (
    <Suspense
      fallback={
        <div className="page-container py-16 flex flex-col items-center text-center">
          <CheckCircle size={64} className="text-green-400 mb-4" />
          <h1 className="text-3xl font-bold mb-2">Оплата прошла!</h1>
          <p className="text-pf-text-muted">Загрузка...</p>
        </div>
      }
    >
      <PaymentSuccessContent />
    </Suspense>
  );
}