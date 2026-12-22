// frontend/src/app/(main)/shop/page.tsx
'use client';

import { useState } from 'react';
import { Zap, CreditCard, ShieldCheck, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { useAuthStore } from '@/store/useAuthStore';
import { SparksBalance } from '@/components/profile/SparksBalance';
import { yoomoneyAPI } from '@/lib/api';
import { useRouter } from 'next/navigation';

const SPARK_PACKS = [
  { id: 'pack1', sparks: 100,   price: 99,   bonus: 0,    label: 'Стартовый',    popular: false },
  { id: 'pack2', sparks: 500,   price: 449,  bonus: 50,   label: 'Базовый',      popular: false },
  { id: 'pack3', sparks: 1000,  price: 849,  bonus: 150,  label: 'Стандартный',  popular: true  },
  { id: 'pack4', sparks: 2500,  price: 1999, bonus: 500,  label: 'Продвинутый',  popular: false },
  { id: 'pack5', sparks: 5000,  price: 3699, bonus: 1300, label: 'Выгодный',     popular: false },
  { id: 'pack6', sparks: 10000, price: 6999, bonus: 3000, label: 'Максимальный', popular: false },
];

export default function ShopPage() {
  const { user, isAuthenticated } = useAuthStore();
  const router = useRouter();
  const [loadingPack, setLoadingPack] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleBuy = async (packId: string) => {
    // Не авторизован — редирект на логин
    if (!isAuthenticated) {
      router.push('/login');
      return;
    }

    setLoadingPack(packId);
    setError(null);

    try {
      const { data } = await yoomoneyAPI.createPayment(packId);
      const { quickPayParams } = data;

      // Динамически создаём и сабмитим форму на ЮMoney
      const form = document.createElement('form');
      form.method = 'POST';
      form.action = 'https://yoomoney.ru/quickpay/confirm';
      form.target = '_blank'; // открываем в новой вкладке

      Object.entries(quickPayParams).forEach(([key, value]) => {
        const input = document.createElement('input');
        input.type = 'hidden';
        input.name = key;
        input.value = value;
        form.appendChild(input);
      });

      // Добавляем выбор способа оплаты — банковская карта по умолчанию
      const paymentType = document.createElement('input');
      paymentType.type = 'hidden';
      paymentType.name = 'paymentType';
      paymentType.value = 'AC'; // AC = банковская карта, PC = кошелёк ЮMoney
      form.appendChild(paymentType);

      document.body.appendChild(form);
      form.submit();
      document.body.removeChild(form);

    } catch (err: any) {
      setError(err?.response?.data?.message || 'Ошибка при создании платежа');
    } finally {
      setLoadingPack(null);
    }
  };

  return (
    <div className="page-container py-8">
      <div className="text-center mb-8">
        <Zap size={40} className="text-pf-spark mx-auto mb-3" />
        <h1 className="text-3xl font-bold">Магазин Sparks</h1>
        <p className="text-pf-text-muted mt-1">
          Пополните баланс для покупки новых игр
        </p>
      </div>

      {isAuthenticated && user && (
        <div className="max-w-md mx-auto mb-8">
          <SparksBalance amount={user.sparks} showBuyButton={false} />
        </div>
      )}

      {error && (
        <div className="max-w-md mx-auto mb-6 p-3 rounded-lg bg-red-500/10 border border-red-500/30 text-red-400 text-sm text-center">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 max-w-4xl mx-auto mb-8">
        {SPARK_PACKS.map((pack) => {
          const isLoading = loadingPack === pack.id;
          return (
            <div
              key={pack.id}
              className={`steam-card p-6 text-center relative ${
                pack.popular ? 'border-amber-500/50 ring-1 ring-amber-500/30' : ''
              }`}
            >
              {pack.popular && (
                <div className="absolute -top-3 left-0 right-0 flex justify-center">
                  <span className="whitespace-nowrap px-3 py-1 bg-gradient-to-r from-amber-500 to-orange-500 text-white text-xs font-bold rounded-full shadow-lg">
                    Лучшее предложение
                  </span>
                </div>
              )}

              <div className={pack.popular ? 'pt-3' : ''}>
                <div className="flex items-center justify-center gap-2 mb-2">
                  <Zap size={28} className="text-pf-spark" />
                  <span className="text-3xl font-black text-pf-spark">
                    {pack.sparks.toLocaleString()}
                  </span>
                </div>

                {pack.bonus > 0 && (
                  <p className="text-sm text-pf-positive mb-3">
                    +{pack.bonus.toLocaleString()} бонусных
                  </p>
                )}

                <p className="text-2xl font-bold mb-4">{pack.price} ₽</p>

                <Button
                  variant={pack.popular ? 'spark' : 'secondary'}
                  className="w-full gap-2"
                  onClick={() => handleBuy(pack.id)}
                  disabled={isLoading || loadingPack !== null}
                >
                  {isLoading ? (
                    <>
                      <Loader2 size={16} className="animate-spin" />
                      Подготовка...
                    </>
                  ) : (
                    <>
                      <CreditCard size={16} />
                      Купить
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