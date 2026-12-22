// frontend/src/app/layout.tsx

import type { Metadata } from 'next';
import './globals.css';
import YandexMetrika from '@/components/common/YandexMetrika';

export const metadata: Metadata = {
  title: 'Pixelforge — Платформа уникальных игр',
  description: 'Играй в уникальные игры, зарабатывай Sparks, повышай ранг и открывай новые миры.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ru">
      <body className="min-h-screen flex flex-col">
        <YandexMetrika />
        {children}
      </body>
    </html>
  );
}