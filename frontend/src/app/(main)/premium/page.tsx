// frontend/src/app/(main)/premium/page.tsx
'use client';

import { useState } from 'react';
import { Crown, Check, CreditCard, Loader2, ShieldCheck } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { useAuthStore } from '@/store/useAuthStore';
import { yoomoneyAPI } from '@/lib/api';
import { useRouter } from 'next/navigation';

const FEATURES = [
  'Доступ ко всем платным играм без покупки',
  'Ежедневный бонус Sparks x1.5',
  'Эксклюзивный значок ⭐ Premium',
  'Приоритетный доступ к новинкам',
  'Поддержка разработчиков платформы',
];

const PLANS = [
  {
    id: 'premium_1',
    name: 'Месяц',
    price: '499 ₽',
    period: '/мес',
    total: null,
    savings: null,
    popular: false,
    description: 'Попробуйте без обязательств',
  },
  {
    id: 'premium_3',
    name: '3 месяца',
    price: '429 ₽',
    period: '/мес',
    total: '1 287 ₽',
    savings: 'Экономия 210 ₽',
    popular: false,
    description: 'Квартальная подписка',
  },
  {
    id: 'premium_6',
    name: 'Полгода',
    price: '349 ₽',
    period: '/мес',
    total: '2 094 ₽',
    savings: 'Экономия 900 ₽',
    popular: true,
    description: 'Лучший выбор',
  },
  {
    id: 'premium_12',
    name: 'Год',
    price: '279 ₽',
    period: '/мес',
    total: '3 348 ₽',
    savings: 'Экономия 2 640 ₽',
    popular: false,
    description: 'Максимальная выгода',
  },
];

export default function PremiumPage() {
  const { user, isAuthenticated } = useAuthStore();
  const router = useRouter();
  const [loadingPlan, setLoadingPlan] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleBuy = async (planId: string) => {
    if (!isAuthenticated) {
      router.push('/login');
      return;
    }

    setLoadingPlan(planId);
    setError(null);

    try {
      const { data } = await yoomoneyAPI.createPremiumPayment(planId);
      const { quickPayParams } = data;

      const form = document.createElement('form');
      form.method = 'POST';
      form.action = 'https://yoomoney.ru/quickpay/confirm';
      form.target = '_blank';

      Object.entries(quickPayParams).forEach(([key, value]) => {
        const input = document.createElement('input');
        input.type = 'hidden';
        input.name = key;
        input.value = value;
        form.appendChild(input);
      });

      const paymentType = document.createElement('input');
      paymentType.type = 'hidden';
      paymentType.name = 'paymentType';
      paymentType.value = 'AC';
      form.appendChild(paymentType);

      document.body.appendChild(form);
      form.submit();
      document.body.removeChild(form);

    } catch (err: any) {
      setError(err?.response?.data?.message || 'Ошибка при создании платежа');
    } finally {
      setLoadingPlan(null);
    }
  };

  // Показываем текущий статус Premium
  const isPremium = user?.role === 'PREMIUM';
  const premiumUntil = user?.premiumUntil
    ? new Date(user.premiumUntil).toLocaleDateString('ru-RU', {
        day: 'numeric', month: 'long', year: 'numeric',
      })
    : null;

  return (
    <div className="page-container py-12">
      {/* Заголовок */}
      <div className="text-center mb-12">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-amber-500 to-orange-500 mb-4">
          <Crown size={32} className="text-white" />
        </div>
        <h1 className="text-4xl font-black mb-3">
          Pixelforge{' '}
          <span className="bg-gradient-to-r from-amber-400 to-orange-400 bg-clip-text text-transparent">
            Premium
          </span>
        </h1>
        <p className="text-lg text-pf-text-secondary max-w-xl mx-auto">
          Получите неограниченный доступ ко всем играм и эксклюзивные бонусы
        </p>
      </div>

      {/* Текущий статус Premium */}
      {isPremium && premiumUntil && (
        <div className="max-w-md mx-auto mb-8 p-4 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center gap-3">
          <Crown size={20} className="text-amber-400 flex-shrink-0" />
          <div>
            <p className="font-semibold text-amber-300">У вас активна Premium подписка</p>
            <p className="text-sm text-pf-text-muted">Действует до {premiumUntil}</p>
            <p className="text-xs text-amber-400/70 mt-0.5">
              Покупка продлит подписку от текущего срока
            </p>
          </div>
        </div>
      )}

      {/* Фичи */}
      <div className="max-w-md mx-auto mb-12">
        <div className="steam-card p-6 space-y-3">
          {FEATURES.map((feature) => (
            <div key={feature} className="flex items-center gap-3">
              <Check size={18} className="text-pf-positive flex-shrink-0" />
              <span className="text-sm">{feature}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Ошибка */}
      {error && (
        <div className="max-w-2xl mx-auto mb-6 p-3 rounded-lg bg-red-500/10 border border-red-500/30 text-red-400 text-sm text-center">
          {error}
        </div>
      )}

      {/* Планы */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 max-w-4xl mx-auto mb-8">
        {PLANS.map((plan) => {
          const isLoading = loadingPlan === plan.id;
          return (
            <div
              key={plan.id}
              className={`steam-card p-6 text-center relative ${
                plan.popular ? 'border-amber-500/50 ring-1 ring-amber-500/30' : ''
              }`}
            >
              {plan.popular && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                  <span className="whitespace-nowrap px-3 py-1 bg-gradient-to-r from-amber-500 to-orange-500 text-white text-xs font-bold rounded-full shadow-lg">
                    Популярный
                  </span>
                </div>
              )}

              <div className={plan.popular ? 'pt-3' : ''}>
                <h3 className="font-bold text-lg mb-2">{plan.name}</h3>

                <div className="mb-1">
                  <span className="text-3xl font-black">{plan.price}</span>
                  <span className="text-pf-text-muted text-sm">{plan.period}</span>
                </div>

                {plan.total && (
                  <p className="text-xs text-pf-text-muted mb-1">
                    Итого: {plan.total}
                  </p>
                )}
                {plan.savings && (
                  <p className="text-xs text-pf-positive mb-4">{plan.savings}</p>
                )}
                {!plan.savings && <div className="mb-4" />}

                <Button
                  variant={plan.popular ? 'spark' : 'secondary'}
                  className="w-full gap-2"
                  onClick={() => handleBuy(plan.id)}
                  disabled={isLoading || loadingPlan !== null}
                >
                  {isLoading ? (
                    <>
                      <Loader2 size={16} className="animate-spin" />
                      Подготовка...
                    </>
                  ) : (
                    <>
                      <CreditCard size={16} />
                      {isPremium ? 'Продлить' : 'Оформить'}
                    </>
                  )}
                </Button>
              </div>
            </div>
          );
        })}
      </div>

      <div className="flex items-center justify-center gap-2 text-sm text-pf-text-muted">
        <ShieldCheck size={16} />
        <span>Безопасная оплата через ЮMoney</span>
      </div>
    </div>
  );
}