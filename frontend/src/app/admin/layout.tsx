'use client';

import { useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { useAuthStore } from '@/store/useAuthStore';
import Link from 'next/link';
import {
  BarChart3, Users, Gamepad2, LogOut, Home,
  Settings, MessageSquare, Shield, Receipt,
} from 'lucide-react';
import { Logo } from '@/components/common/Logo';

// Навигация с пометкой, кто может видеть
const ADMIN_NAV = [
  { href: '/admin', label: 'Статистика', icon: BarChart3, exact: true, roles: ['DEVELOPER', 'MODERATOR'] },
  { href: '/admin/users', label: 'Пользователи', icon: Users, roles: ['DEVELOPER', 'MODERATOR'] },
  { href: '/admin/reviews', label: 'Отзывы', icon: MessageSquare, roles: ['DEVELOPER', 'MODERATOR'] },
  { href: '/admin/games', label: 'Игры', icon: Gamepad2, roles: ['DEVELOPER'] },
  { href: '/admin/transactions', label: 'Транзакции', icon: Receipt, roles: ['DEVELOPER', 'MODERATOR'] },
  { href: '/admin/game-results', label: 'Прохождения', icon: Gamepad2, roles: ['DEVELOPER', 'MODERATOR'] },
];

const PANEL_ROLES = ['DEVELOPER', 'MODERATOR'];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { user, isAuthenticated, isLoading, logout } = useAuthStore();

  useEffect(() => {
    if (!isLoading && (!isAuthenticated || !user || !PANEL_ROLES.includes(user.role))) {
      router.push('/');
    }
  }, [isLoading, isAuthenticated, user, router]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-pf-darker flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-400" />
      </div>
    );
  }

  if (!user || !PANEL_ROLES.includes(user.role)) return null;

  const isDeveloper = user.role === 'DEVELOPER';
  const panelTitle = isDeveloper ? 'Панель разработчика' : 'Панель управления';

  // Фильтруем навигацию по роли
  const visibleNav = ADMIN_NAV.filter(item => item.roles.includes(user.role));

  return (
    <div className="min-h-screen bg-pf-darker flex">
      {/* Sidebar */}
      <aside className="w-64 bg-pf-surface border-r border-pf-border flex flex-col flex-shrink-0">
        <div className="p-5 border-b border-pf-border">
          <Logo size="sm" />
          <div className={`mt-2 text-xs font-medium flex items-center gap-1 ${isDeveloper ? 'text-purple-400' : 'text-blue-400'}`}>
            {isDeveloper ? <Settings size={12} /> : <Shield size={12} />}
            {panelTitle}
          </div>
        </div>

        <nav className="flex-1 p-3 space-y-1">
          {visibleNav.map((item) => {
            const Icon = item.icon;
            const isActive = item.exact ? pathname === item.href : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors ${
                  isActive
                    ? 'bg-pf-accent/15 text-pf-accent-light'
                    : 'text-pf-text-secondary hover:text-pf-text hover:bg-pf-surface-light'
                }`}
              >
                <Icon size={18} />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="p-3 border-t border-pf-border space-y-1">
          <div className="px-3 py-2 text-xs text-pf-text-muted">
            Вошли как: <span className="font-medium text-pf-text">{user.username}</span>
          </div>
          <Link href="/" className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-pf-text-secondary hover:text-pf-text hover:bg-pf-surface-light transition-colors text-sm">
            <Home size={18} />На сайт
          </Link>
          <button
            onClick={logout}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-pf-negative hover:bg-pf-surface-light transition-colors text-sm"
          >
            <LogOut size={18} />Выйти
          </button>
        </div>
      </aside>

      <main className="flex-1 overflow-auto">
        <div className="p-8">{children}</div>
      </main>
    </div>
  );
}