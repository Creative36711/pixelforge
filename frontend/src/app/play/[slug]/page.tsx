'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { ArrowLeft, Maximize2, Minimize2, ChevronRight, Info, AlertTriangle, Lock } from 'lucide-react';
import Link from 'next/link';
import { useAuthStore } from '@/store/useAuthStore';
import { gamesAPI, gamesServerAPI } from '@/lib/api';

const GAMES_SERVER = process.env.NEXT_PUBLIC_GAMES_URL || 'http://localhost:3001';
const EARLY_ACCESS_ROLES = ['PREMIUM', 'TESTER', 'MODERATOR', 'DEVELOPER'];

// ─── Определяем iOS ──────────────────────────────────────────────────

function isIOS(): boolean {
  if (typeof navigator === 'undefined') return false;
  return /iPad|iPhone|iPod/.test(navigator.userAgent) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
}

function canUseNativeFullscreen(): boolean {
  if (typeof document === 'undefined') return false;
  return !!(
    document.documentElement.requestFullscreen ||
    (document.documentElement as any).webkitRequestFullscreen ||
    (document.documentElement as any).mozRequestFullScreen ||
    (document.documentElement as any).msRequestFullscreen
  );
}

// ─── Экран "нет доступа к раннему доступу" ───────────────────────────

function EarlyAccessBlocked({ slug }: { slug: string }) {
  return (
    <div className="min-h-screen bg-pf-darker flex flex-col items-center justify-center p-6">
      <div className="w-full max-w-md text-center">
        <div className="w-20 h-20 rounded-2xl bg-amber-500/20 flex items-center justify-center mx-auto mb-6">
          <Lock size={36} className="text-amber-400" />
        </div>
        <h1 className="text-2xl font-black mb-3">Ранний доступ</h1>
        <p className="text-pf-text-secondary mb-2">
          Эта игра сейчас в раннем доступе.
        </p>
        <p className="text-pf-text-muted text-sm mb-8 leading-relaxed">
          Поиграть могут только пользователи с подпиской{' '}
          <span className="text-amber-300 font-medium">Premium</span>, а также{' '}
          <span className="text-green-300 font-medium">Тестировщики</span>,{' '}
          <span className="text-blue-300 font-medium">Модераторы</span> и{' '}
          <span className="text-purple-300 font-medium">Разработчики</span>.
        </p>
        <Link
          href={`/store/${slug}`}
          className="inline-flex items-center gap-2 px-6 py-3 rounded-xl
                     bg-pf-accent/20 border border-pf-accent/40
                     text-pf-accent-light hover:bg-pf-accent/30 transition-colors
                     font-medium text-sm"
        >
          <ArrowLeft size={16} />
          Назад к описанию игры
        </Link>
      </div>
    </div>
  );
}

// ─── Экран выбора версии ─────────────────────────────────────────────

interface VersionSelectProps {
  slug: string;
  versions: string[];
  onSelect: (version: string) => void;
}

function VersionSelect({ slug, versions, onSelect }: VersionSelectProps) {
  return (
    <div className="min-h-screen bg-pf-darker flex flex-col items-center justify-center p-6">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="w-16 h-16 rounded-2xl bg-pf-accent/20 flex items-center justify-center mx-auto mb-4">
            <span className="text-3xl font-black text-pf-accent-light">
              {slug[0].toUpperCase()}
            </span>
          </div>
          <h1 className="text-2xl font-black mb-1">Выберите версию</h1>
          <p className="text-pf-text-muted text-sm">
            Для игры <span className="text-pf-text font-medium">«{slug}»</span> доступно несколько версий
          </p>
        </div>

        <div className="space-y-3 mb-6">
          {[...versions].reverse().map((ver, i) => {
            const isLatest = i === 0;
            return (
              <button
                key={ver}
                onClick={() => onSelect(ver)}
                className={`w-full flex items-center justify-between p-4 rounded-xl border
                            transition-all duration-200 text-left group
                            ${isLatest
                              ? 'border-pf-accent/50 bg-pf-accent/10 hover:bg-pf-accent/20'
                              : 'border-pf-border bg-pf-surface hover:border-pf-accent/30 hover:bg-pf-surface-light'
                            }`}
              >
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-lg flex items-center justify-center font-mono text-sm font-bold
                                  ${isLatest ? 'bg-pf-accent/30 text-pf-accent-light' : 'bg-pf-surface-light text-pf-text-muted'}`}>
                    {ver}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-sm">Версия {ver}</span>
                      {isLatest && (
                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-pf-accent text-white font-bold">
                          Актуальная
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-pf-text-muted mt-0.5">
                      {isLatest ? 'Последнее обновление' : 'Предыдущая версия'}
                    </p>
                  </div>
                </div>
                <ChevronRight
                  size={18}
                  className={`flex-shrink-0 transition-transform group-hover:translate-x-0.5
                              ${isLatest ? 'text-pf-accent-light' : 'text-pf-text-muted'}`}
                />
              </button>
            );
          })}
        </div>

        <div className="rounded-xl border border-amber-500/25 bg-amber-500/8 p-4">
          <div className="flex items-start gap-3">
            <AlertTriangle size={18} className="text-amber-400 flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-semibold text-amber-300 mb-1">Совместимость сохранений</p>
              <p className="text-xs text-amber-200/70 leading-relaxed">
                Прогресс и сохранения привязаны к конкретной версии игры. Если вы начали
                прохождение в версии <strong>1.1</strong> — продолжить его можно только
                в этой же версии. Переход на другую версию начнёт игру заново.
              </p>
            </div>
          </div>
        </div>

        <div className="mt-4 text-center">
          <Link
            href={`/store/${slug}`}
            className="text-xs text-pf-text-muted hover:text-pf-text transition-colors inline-flex items-center gap-1"
          >
            <ArrowLeft size={12} />
            Назад к описанию игры
          </Link>
        </div>
      </div>
    </div>
  );
}

// ─── Игровой экран ───────────────────────────────────────────────────

interface GameFrameProps {
  slug: string;
  version: string | null;
  versions: string[];
}

function GameFrame({ slug, version, versions }: GameFrameProps) {
  const iframeRef    = useRef<HTMLIFrameElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  // CSS-фолбэк для iOS (где нет нативного Fullscreen API)
  const [isFauxFullscreen, setIsFauxFullscreen] = useState(false);

  const gameUrl = version
    ? `${GAMES_SERVER}/${slug}/${version}/index.html`
    : `${GAMES_SERVER}/${slug}/index.html`;

  // ── Отправка токена в iframe ──────────────────────────────────────
  const sendTokenToGame = useCallback(() => {
    const token   = localStorage.getItem('accessToken');
    const apiBase = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';
    iframeRef.current?.contentWindow?.postMessage(
      { type: 'PIXELFORGE_INIT', token, apiBase },
      '*',
    );
  }, []);

  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      if (!event.data || typeof event.data !== 'object') return;
      if (event.data.type === 'PIXELFORGE_READY') sendTokenToGame();
    };
    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, [sendTokenToGame]);

  const handleIframeLoad = () => {
    setTimeout(sendTokenToGame, 500);
  };

  // ── Отслеживание нативного fullscreen ─────────────────────────────
  useEffect(() => {
    const onChange = () => {
      const nativeFs = !!(
        document.fullscreenElement ||
        (document as any).webkitFullscreenElement ||
        (document as any).mozFullScreenElement ||
        (document as any).msFullscreenElement
      );
      setIsFullscreen(nativeFs);
      // Если вышли из нативного FS, убираем и faux
      if (!nativeFs) setIsFauxFullscreen(false);
    };

    document.addEventListener('fullscreenchange',       onChange);
    document.addEventListener('webkitfullscreenchange', onChange);
    document.addEventListener('mozfullscreenchange',    onChange);
    document.addEventListener('MSFullscreenChange',     onChange);

    return () => {
      document.removeEventListener('fullscreenchange',       onChange);
      document.removeEventListener('webkitfullscreenchange', onChange);
      document.removeEventListener('mozfullscreenchange',    onChange);
      document.removeEventListener('MSFullscreenChange',     onChange);
    };
  }, []);

  // ── При faux-fullscreen скрываем скроллбар и фиксируем скролл ─────
  useEffect(() => {
    if (isFauxFullscreen) {
      document.body.style.overflow = 'hidden';
      // На iOS пытаемся скрыть адресную строку
      window.scrollTo(0, 1);
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isFauxFullscreen]);

  // ── Переключение полноэкранного режима ────────────────────────────
  const toggleFullscreen = async () => {
    const isCurrentlyFull = isFullscreen || isFauxFullscreen;

    // ── Выход ───────────────────────────────────────────────────────
    if (isCurrentlyFull) {
      // Выход из нативного FS
      if (isFullscreen) {
        try {
          if (document.exitFullscreen)                      await document.exitFullscreen();
          else if ((document as any).webkitExitFullscreen)  (document as any).webkitExitFullscreen();
          else if ((document as any).mozCancelFullScreen)   (document as any).mozCancelFullScreen();
          else if ((document as any).msExitFullscreen)      (document as any).msExitFullscreen();
        } catch { /* ignore */ }
      }
      // Выход из faux FS
      setIsFauxFullscreen(false);
      setIsFullscreen(false);
      return;
    }

    // ── Вход ────────────────────────────────────────────────────────
    // Пробуем нативный Fullscreen API
    if (canUseNativeFullscreen()) {
      const container = containerRef.current;
      const iframe    = iframeRef.current;

      // Пробуем container
      if (container) {
        try {
          if (container.requestFullscreen) {
            await container.requestFullscreen();
            return;
          }
          if ((container as any).webkitRequestFullscreen) {
            (container as any).webkitRequestFullscreen();
            return;
          }
          if ((container as any).mozRequestFullScreen) {
            (container as any).mozRequestFullScreen();
            return;
          }
          if ((container as any).msRequestFullscreen) {
            (container as any).msRequestFullscreen();
            return;
          }
        } catch { /* fallthrough */ }
      }

      // Пробуем iframe
      if (iframe) {
        try {
          if (iframe.requestFullscreen) {
            await iframe.requestFullscreen();
            return;
          }
          if ((iframe as any).webkitRequestFullscreen) {
            (iframe as any).webkitRequestFullscreen();
            return;
          }
        } catch { /* fallthrough */ }
      }
    }

    // Фолбэк: CSS faux-fullscreen (iOS и любые браузеры без FS API)
    setIsFauxFullscreen(true);
  };

  const isEffectivelyFullscreen = isFullscreen || isFauxFullscreen;

  return (
    <div className={`bg-pf-darker flex flex-col ${
      isFauxFullscreen ? 'fixed inset-0 z-[9999]' : 'min-h-screen'
    }`}>

      {/* ── Топбар ──────────────────────────────────────────────── */}
      {!isFauxFullscreen && (
        <div className="flex items-center justify-between px-6 py-3 bg-pf-darker border-b border-pf-border flex-shrink-0">
          <Link
            href={`/store/${slug}`}
            className="inline-flex items-center gap-2 text-pf-text-muted hover:text-pf-text transition-colors text-sm"
          >
            <ArrowLeft size={16} />
            Назад к игре
          </Link>

          <div className="flex items-center gap-3">
            {version && (
              <div className="flex items-center gap-1.5 px-3 py-1 rounded-md bg-pf-surface border border-pf-border text-xs text-pf-text-muted">
                <Info size={12} />
                Версия {version}
                {versions.length > 1 && (
                  <span className="text-pf-text-muted/50">
                    {' '}·{' '}
                    {versions.indexOf(version) === versions.length - 1
                      ? 'актуальная'
                      : 'старая'}
                  </span>
                )}
              </div>
            )}

            <button
              onClick={toggleFullscreen}
              className="flex items-center gap-2 px-3 py-1.5 rounded-lg
                         bg-pf-accent/10 border border-pf-accent/30
                         hover:bg-pf-accent/20 hover:border-pf-accent/60
                         text-pf-accent-light transition-all duration-200
                         text-sm font-medium"
            >
              <Maximize2 size={16} />
              <span className="hidden sm:inline">На весь экран</span>
            </button>
          </div>
        </div>
      )}

      {/* ── Игровой контейнер ────────────────────────────────────── */}
      <div className={`flex-1 flex items-center justify-center ${
        isFauxFullscreen ? '' : 'p-4'
      }`}>
        <div
          ref={containerRef}
          id="game-container"
          className={`relative bg-black overflow-hidden ${
            isFauxFullscreen
              ? 'w-full h-full rounded-none border-0'
              : 'w-full max-w-5xl rounded-xl border border-pf-border shadow-2xl'
          }`}
          style={isFauxFullscreen ? undefined : { aspectRatio: '16/9' }}
        >
          <iframe
            ref={iframeRef}
            src={gameUrl}
            className="w-full h-full border-0"
            allow="fullscreen; autoplay"
            allowFullScreen
            title={`Game: ${slug}${version ? ` v${version}` : ''}`}
            onLoad={handleIframeLoad}
          />

          {/* Кнопка свернуть — поверх игры в faux-fullscreen */}
          {isFauxFullscreen && (
            <button
              onClick={toggleFullscreen}
              className="absolute top-3 right-3 z-50 p-2 rounded-lg
                         bg-black/60 backdrop-blur hover:bg-black/80
                         text-white transition-all duration-200
                         active:scale-95"
            >
              <Minimize2 size={20} />
            </button>
          )}
        </div>
      </div>

      {/* Кнопка свернуть в нативном fullscreen (не faux) */}
      {isFullscreen && !isFauxFullscreen && (
        <button
          onClick={toggleFullscreen}
          className="fixed top-3 right-3 z-[10000] p-2 rounded-lg
                     bg-black/60 backdrop-blur hover:bg-black/80
                     text-white transition-all duration-200"
        >
          <Minimize2 size={20} />
        </button>
      )}
    </div>
  );
}

// ─── Главная страница ────────────────────────────────────────────────

type Stage = 'loading' | 'early-access-blocked' | 'select-version' | 'playing';

export default function PlayPage() {
  const params = useParams();
  const router = useRouter();
  const slug   = params.slug as string;
  const { user, isAuthenticated, isLoading: authLoading } = useAuthStore();

  const [stage, setStage]                     = useState<Stage>('loading');
  const [versions, setVersions]               = useState<string[]>([]);
  const [selectedVersion, setSelectedVersion] = useState<string | null>(null);

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.push('/login');
      return;
    }
    if (!authLoading && isAuthenticated) {
      checkAccessAndLoad();
    }
  }, [authLoading, isAuthenticated, slug, user]);

  const checkAccessAndLoad = async () => {
    try {
      const { data: game } = await gamesAPI.getBySlug(slug);

      if (game.isEarlyAccess) {
        const userRole = user?.role ?? '';
        if (!EARLY_ACCESS_ROLES.includes(userRole)) {
          setStage('early-access-blocked');
          return;
        }
      }

      await loadVersions();
    } catch {
      router.push('/store');
    }
  };

  const loadVersions = async () => {
    try {
      const { data } = await gamesServerAPI.getVersions(slug);
      const vers = data.versions ?? [];
      setVersions(vers);

      if (vers.length <= 1) {
        setSelectedVersion(vers.length === 1 ? vers[0] : null);
        setStage('playing');
      } else {
        setStage('select-version');
      }
    } catch {
      setSelectedVersion(null);
      setStage('playing');
    }
  };

  const handleVersionSelect = (version: string) => {
    setSelectedVersion(version);
    setStage('playing');
  };

  if (stage === 'loading' || authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-pf-darker">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-pf-accent" />
      </div>
    );
  }

  if (stage === 'early-access-blocked') {
    return <EarlyAccessBlocked slug={slug} />;
  }

  if (stage === 'select-version') {
    return (
      <VersionSelect
        slug={slug}
        versions={versions}
        onSelect={handleVersionSelect}
      />
    );
  }

  return (
    <GameFrame
      slug={slug}
      version={selectedVersion}
      versions={versions}
    />
  );
}