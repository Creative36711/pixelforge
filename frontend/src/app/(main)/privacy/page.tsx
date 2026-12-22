export const metadata = {
  title: 'Политика конфиденциальности — Pixelforge',
  description: 'Политика обработки персональных данных Pixelforge',
};

// ЗАМЕНИТЕ НА СЕГОДНЯШНЮЮ ДАТУ
const LAST_UPDATED = '31 мая 2026 года';

// ЗАМЕНИТЕ: ваше полное ФИО
const OWNER_NAME = 'Фамилия Имя Отчество';

export default function PrivacyPage() {
  return (
    <div className="page-container py-12 max-w-3xl mx-auto">
      <h1 className="text-4xl font-black mb-2">Политика конфиденциальности</h1>
      <p className="text-pf-text-muted mb-8">Последнее обновление: {LAST_UPDATED}</p>

      <div className="steam-card p-8 space-y-8 text-pf-text-secondary leading-relaxed">
        <section>
          <h2 className="text-xl font-bold text-pf-text mb-3">1. Общие положения</h2>
          <p>
            Настоящая Политика конфиденциальности определяет порядок сбора, хранения, обработки и
            передачи персональных данных пользователей игровой платформы Pixelforge (pixelforge.ru).
            Оператором персональных данных является самозанятый {OWNER_NAME} (далее — «Оператор»).
          </p>
          <p className="mt-3">
            Используя платформу, вы соглашаетесь с условиями настоящей политики. Обработка данных
            осуществляется в соответствии с Федеральным законом № 152-ФЗ «О персональных данных».
          </p>
        </section>

        <section>
          <h2 className="text-xl font-bold text-pf-text mb-3">2. Какие данные мы собираем</h2>
          <p className="font-medium text-pf-text">При регистрации:</p>
          <ul className="mt-2 space-y-1 list-disc list-inside">
            <li>Адрес электронной почты;</li>
            <li>Имя пользователя (никнейм);</li>
            <li>Зашифрованный пароль.</li>
          </ul>
          <p className="font-medium text-pf-text mt-4">При использовании платформы:</p>
          <ul className="mt-2 space-y-1 list-disc list-inside">
            <li>Игровая статистика (результаты, рейтинг, время игры);</li>
            <li>Транзакционные данные (покупки, переводы Sparks);</li>
            <li>IP-адрес и данные браузера (для безопасности).</li>
          </ul>
          <p className="font-medium text-pf-text mt-4">При оплате:</p>
          <ul className="mt-2 space-y-1 list-disc list-inside">
            <li>Данные платёжной карты обрабатываются исключительно ЮKassa — мы их не храним;</li>
            <li>Информация о совершённых транзакциях (сумма, дата, статус).</li>
          </ul>
        </section>

        <section>
          <h2 className="text-xl font-bold text-pf-text mb-3">3. Цели обработки данных</h2>
          <ul className="space-y-2 list-disc list-inside">
            <li>Обеспечение работы аккаунта и доступа к сервисам;</li>
            <li>Обработка платежей и активация подписок;</li>
            <li>Обеспечение безопасности и защита от мошенничества;</li>
            <li>Техническая поддержка пользователей.</li>
          </ul>
        </section>

        <section>
          <h2 className="text-xl font-bold text-pf-text mb-3">4. Передача данных третьим лицам</h2>
          <p>
            Мы не продаём и не передаём ваши персональные данные третьим лицам, за исключением:
          </p>
          <ul className="mt-3 space-y-2 list-disc list-inside">
            <li>
              <strong className="text-pf-text">ЮKassa</strong> — платёжный шлюз для обработки транзакций
              (передаются только данные, необходимые для проведения платежа);
            </li>
            <li>Государственных органов — по законному требованию;</li>
            <li>Сервисов хостинга — для обеспечения работы платформы.</li>
          </ul>
        </section>

        <section>
          <h2 className="text-xl font-bold text-pf-text mb-3">5. Хранение данных</h2>
          <p>
            Пароли хранятся в зашифрованном виде. Передача данных осуществляется по защищённому
            протоколу HTTPS.
          </p>
          <p className="mt-3">
            Данные хранятся в течение всего срока действия аккаунта и удаляются по запросу пользователя.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-bold text-pf-text mb-3">6. Права пользователей</h2>
          <p>В соответствии с ФЗ-152 вы имеете право:</p>
          <ul className="mt-3 space-y-2 list-disc list-inside">
            <li>Получить информацию о хранимых данных;</li>
            <li>Исправить неточные данные;</li>
            <li>Удалить аккаунт и связанные данные;</li>
            <li>Отозвать согласие на обработку данных.</li>
          </ul>
          <p className="mt-3">
            Для реализации прав обратитесь на support@pixelforge.ru.
            Запросы обрабатываются в срок до 30 дней.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-bold text-pf-text mb-3">7. Файлы cookie</h2>
          <p>
            Платформа использует необходимые файлы cookie для обеспечения входа в систему и базовой
            функциональности. Мы не используем cookie для рекламных целей.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-bold text-pf-text mb-3">8. Контакты</h2>
          <div className="space-y-1">
            <p>Оператор персональных данных: {OWNER_NAME}</p>
            <p>Email: owner@example.com</p>
          </div>
        </section>
      </div>
    </div>
  );
}