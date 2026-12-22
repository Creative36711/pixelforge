import { Mail } from 'lucide-react';

export const metadata = {
  title: 'Контакты — Pixelforge',
  description: 'Свяжитесь с командой Pixelforge',
};

const OWNER_NAME = 'Фамилия Имя Отчество';
const OWNER_INN = '000000000000';
const OWNER_CITY = 'г. Город'; 

export default function ContactsPage() {
  return (
    <div className="page-container py-12 max-w-3xl mx-auto">
      <h1 className="text-4xl font-black mb-3">Контакты</h1>
      <p className="text-pf-text-muted mb-10">
        Если у вас есть вопросы — напишите нам.
      </p>

      <div className="grid grid-cols-1 gap-4 mb-10">
        <div className="steam-card p-6">
          <div className="flex items-center gap-3 mb-3">
            <div className="p-2.5 rounded-xl bg-pf-accent/20 text-pf-accent-light">
              <Mail size={20} />
            </div>
            <h3 className="font-semibold">Email</h3>
          </div>
          <p className="text-pf-text-muted text-sm mb-2">По всем вопросам:</p>
          <a href="mailto:owner@example.com" className="text-pf-accent-light hover:underline font-medium">
            owner@example.com
          </a>
        </div>

        <div className="steam-card p-6">
          <h3 className="font-semibold mb-4">Реквизиты</h3>
          <div className="space-y-2 text-sm text-pf-text-secondary">
            <p><span className="text-pf-text-muted">Исполнитель:</span> Самозанятый {OWNER_NAME}</p>
            <p><span className="text-pf-text-muted">ИНН:</span> {OWNER_INN}</p>
            <p><span className="text-pf-text-muted">Город:</span> {OWNER_CITY}</p>
          </div>
        </div>
      </div>

      <div className="steam-card p-6">
        <h2 className="font-bold text-lg mb-3">Часто задаваемые вопросы</h2>
        <div className="space-y-4">
          {[
            {
              q: 'Как вернуть деньги?',
              a: 'Возврат средств осуществляется в течение 14 дней с момента покупки, если подписка не была активирована. Напишите на support@pixelforge.ru.',
            },
            {
              q: 'Платёж прошёл, но Premium не активировался?',
              a: 'Обновите страницу профиля. Если проблема не решилась в течение 15 минут — напишите в поддержку, приложив скриншот чека.',
            },
            {
              q: 'Безопасно ли вводить данные карты?',
              a: 'Да. Все платежи проводятся через сертифицированный платёжный шлюз ЮKassa. Мы не храним данные вашей карты.',
            },
          ].map((item, i) => (
            <div key={i} className="border-b border-pf-border pb-4 last:border-0 last:pb-0">
              <p className="font-medium mb-1">{item.q}</p>
              <p className="text-sm text-pf-text-muted">{item.a}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}