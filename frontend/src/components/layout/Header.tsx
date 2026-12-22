'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Store, Trophy, Crown, Zap, User, LogOut,
  Library, Menu, X, Gamepad2, Settings,
} from 'lucide-react';
import { useState } from 'react';
import { Logo } from '@/components/common/Logo';
import { SearchBar } from '@/components/common/SearchBar';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { useAuthStore } from '@/store/useAuthStore';
import { cn, formatSparks } from '@/lib/utils';

const NAV_LINKS = [
  { href: '/store', label: 'Магазин', icon: Store },
  { href: '/free-games', label: 'Бесплатные', icon: Gamepad2 },
  { href: '/leaderboard', label: 'Рейтинг', icon: Trophy },
  { href: '/premium', label: 'Premium', icon: Crown },
];

// Роли с доступом к панели управления
const PANEL_ROLES = ['DEVELOPER', 'MODERATOR'];

export function Header() {
  const pathname = usePathname();
  const { user, isAuthenticated, isLoading, fetchProfile, logout } = useAuthStore();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);

  useEffect(() => { fetchProfile(); }, [fetchProfile]);

  const canAccessPanel = user && PANEL_ROLES.includes(user.role);
  const panelLabel = user?.role === 'DEVELOPER' ? 'Панель разработчика' : 'Панель управления';

  return (
    <header className="sticky top-0 z-40 bg-pf-darker/95 backdrop-blur-md border-b border-pf-border">
      <div className="page-container">
        <div className="flex items-center justify-between h-16 gap-4">
          <Logo size="sm" />

          <nav className="hidden lg:flex items-center gap-1">
            {NAV_LINKS.map((link) => {
              const Icon = link.icon;
              const isActive = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    'flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-all duration-200',
                    isActive
                      ? 'bg-pf-accent/15 text-pf-accent-light'
                      : 'text-pf-text-secondary hover:text-pf-text hover:bg-pf-surface-light',
                  )}
                >
                  <Icon size={16} />
                  {link.label}
                  {link.href === '/premium' && (
                    <Badge variant="spark" className="ml-1">PRO</Badge>
                  )}
                </Link>
              );
            })}
          </nav>

          <div className="hidden md:block flex-1 max-w-md">
            <SearchBar />
          </div>

          <div className="flex items-center gap-3">
            {isLoading ? (
              <div className="w-8 h-8 rounded-full bg-pf-surface-light animate-pulse" />
            ) : isAuthenticated && user ? (
              <>
                <Link
                  href="/shop"
                  className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-lg
                             bg-amber-500/10 border border-amber-500/20 hover:border-amber-500/40
                             transition-all duration-200 group"
                >
                  <Zap size={16} className="text-pf-spark group-hover:animate-pulse" />
                  <span className="text-sm font-bold text-pf-spark">
                    {formatSparks(user.sparks)}
                  </span>
                </Link>

                <div className="relative">
                  <button
                    onClick={() => setProfileMenuOpen(!profileMenuOpen)}
                    className="flex items-center gap-2 px-3 py-1.5 rounded-lg hover:bg-pf-surface-light transition-all duration-200"
                  >
                    {/* ✅ Аватар: картинка или заглушка с буквой */}
                    <div className="w-8 h-8 rounded-full overflow-hidden bg-pf-accent/30 flex items-center justify-center text-sm font-bold text-pf-accent-light flex-shrink-0">
                      {user.avatarUrl ? (
                        <img
                          src={user.avatarUrl}
                          alt={user.username}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        user.username[0].toUpperCase()
                      )}
                    </div>
                    <span className="hidden sm:block text-sm font-medium">
                      {user.username}
                    </span>
                  </button>

                  {profileMenuOpen && (
                    <>
                      <div className="fixed inset-0 z-10" onClick={() => setProfileMenuOpen(false)} />
                      <div className="absolute right-0 top-full mt-2 w-56 bg-pf-surface border border-pf-border rounded-xl shadow-xl z-20 py-2 animate-slide-up">
                        <div className="px-4 py-2 border-b border-pf-border">
                          <p className="font-medium">{user.username}</p>
                          <p className="text-xs text-pf-text-muted">{user.rank}</p>
                        </div>

                        <Link href="/profile" className="flex items-center gap-3 px-4 py-2.5 text-sm hover:bg-pf-surface-hover transition-colors" onClick={() => setProfileMenuOpen(false)}>
                          <User size={16} />Профиль
                        </Link>
                        <Link href="/profile/library" className="flex items-center gap-3 px-4 py-2.5 text-sm hover:bg-pf-surface-hover transition-colors" onClick={() => setProfileMenuOpen(false)}>
                          <Library size={16} />Библиотека
                        </Link>
                        <Link href="/shop" className="flex items-center gap-3 px-4 py-2.5 text-sm hover:bg-pf-surface-hover transition-colors" onClick={() => setProfileMenuOpen(false)}>
                          <Zap size={16} className="text-pf-spark" />Магазин Sparks
                        </Link>

                        {canAccessPanel && (
                          <Link
                            href="/admin"
                            className="flex items-center gap-3 px-4 py-2.5 text-sm text-purple-300 hover:bg-pf-surface-hover transition-colors"
                            onClick={() => setProfileMenuOpen(false)}
                          >
                            <Settings size={16} />
                            {panelLabel}
                          </Link>
                        )}

                        <div className="border-t border-pf-border mt-1 pt-1">
                          <button
                            onClick={() => { logout(); setProfileMenuOpen(false); }}
                            className="flex items-center gap-3 px-4 py-2.5 text-sm text-pf-negative hover:bg-pf-surface-hover transition-colors w-full"
                          >
                            <LogOut size={16} />Выйти
                          </button>
                        </div>
                      </div>
                    </>
                  )}
                </div>
              </>
            ) : (
              <div className="flex items-center gap-2">
                <Link href="/login"><Button variant="ghost" size="sm">Войти</Button></Link>
                <Link href="/register"><Button size="sm">Регистрация</Button></Link>
              </div>
            )}

            <button className="lg:hidden p-2 hover:bg-pf-surface-light rounded-md" onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
              {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>

        <div className="md:hidden pb-3">
          <SearchBar />
        </div>
      </div>

      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-pf-border bg-pf-darker animate-slide-up">
          <div className="page-container py-4 space-y-1">
            {NAV_LINKS.map((link) => {
              const Icon = link.icon;
              return (
                <Link key={link.href} href={link.href} onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-3 px-4 py-3 rounded-lg text-pf-text-secondary hover:text-pf-text hover:bg-pf-surface-light transition-colors">
                  <Icon size={18} />{link.label}
                </Link>
              );
            })}
            {canAccessPanel && (
              <Link href="/admin" onClick={() => setMobileMenuOpen(false)}
                className="flex items-center gap-3 px-4 py-3 rounded-lg text-purple-300 hover:bg-pf-surface-light transition-colors">
                <Settings size={18} />{panelLabel}
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
}