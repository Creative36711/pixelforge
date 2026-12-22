'use client';

import { useEffect, useState, useCallback, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  Play, Zap, ShoppingCart, Clock, Users,
  ArrowLeft, CheckCircle, RefreshCw, ChevronDown, ChevronUp,
  ChevronLeft, ChevronRight, X, Maximize2,
} from 'lucide-react';
import { Game, Review, GENRE_LABELS } from '@/types';
import { gamesAPI, reviewsAPI, transactionsAPI } from '@/lib/api';
import { useAuthStore } from '@/store/useAuthStore';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { ReviewSummary } from '@/components/reviews/ReviewSummary';
import { ReviewCard } from '@/components/reviews/ReviewCard';
import { ReviewForm } from '@/components/reviews/ReviewForm';
import { formatSparks, formatDate } from '@/lib/utils';
import toast from 'react-hot-toast';

// ─── Роли ────────────────────────────────────────────────────────────

const FULL_ACCESS_ROLES = ['PREMIUM', 'TESTER', 'MODERATOR', 'DEVELOPER'] as const;
const EARLY_ACCESS_ROLES = ['PREMIUM', 'TESTER', 'MODERATOR', 'DEVELOPER'] as const;

function hasUserFullAccess(role: string, isPremium: boolean): boolean {
  return isPremium || FULL_ACCESS_ROLES.includes(role as any);
}

function hasEarlyAccess(role: string): boolean {
  return EARLY_ACCESS_ROLES.includes(role as any);
}

const FREE_ACCESS_LABELS: Record<string, { text: string; style: string }> = {
  PREMIUM:   { text: '⭐ Premium — бесплатный доступ',     style: 'text-amber-300 bg-amber-500/10 border-amber-500/20' },
  TESTER:    { text: '🧪 Тестировщик — бесплатный доступ', style: 'text-green-300 bg-green-500/10 border-green-500/20' },
  MODERATOR: { text: '🛡️ Модератор — бесплатный доступ',   style: 'text-blue-300 bg-blue-500/10 border-blue-500/20' },
  DEVELOPER: { text: '⚙️ Разработчик — бесплатный доступ', style: 'text-purple-300 bg-purple-500/10 border-purple-500/20' },
};

function FreeAccessBadge({ role }: { role: string }) {
  const meta = FREE_ACCESS_LABELS[role] ?? FREE_ACCESS_LABELS['PREMIUM'];
  return (
    <div className={`text-xs px-3 py-1.5 rounded-md border ${meta.style}`}>
      {meta.text}
    </div>
  );
}

// ─── Early Access Banner ──────────────────────────────────────────────

function EarlyAccessBanner({ canPlay }: { canPlay: boolean }) {
  return (
    <div className={`rounded-xl border p-4 ${
      canPlay
        ? 'bg-amber-500/10 border-amber-500/30'
        : 'bg-pf-surface border-pf-border'
    }`}>
      <div className="flex items-start gap-3">
        <span className="text-2xl flex-shrink-0">🚀</span>
        <div>
          <p className={`font-semibold text-sm mb-1 ${canPlay ? 'text-amber-300' : 'text-pf-text'}`}>
            Ранний доступ
          </p>
          {canPlay ? (
            <p className="text-xs text-amber-200/80 leading-relaxed">
              Вы можете играть в эту игру в рамках раннего доступа.
              Игра ещё в разработке — возможны баги и неполный контент.
            </p>
          ) : (
            <p className="text-xs text-pf-text-muted leading-relaxed">
              Игра находится в раннем доступе. Сейчас поиграть могут только
              пользователи с подпиской <span className="text-amber-300 font-medium">Premium</span>,{' '}
              а также <span className="text-green-300 font-medium">Тестировщики</span>,{' '}
              <span className="text-blue-300 font-medium">Модераторы</span> и{' '}
              <span className="text-purple-300 font-medium">Разработчики</span>.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── YouTube Shorts embed ─────────────────────────────────────────────

function YouTubeShortsEmbed({ videoId, title = 'Shorts' }: { videoId: string; title?: string }) {
  const [loaded, setLoaded] = useState(false);
  const thumbnail = `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`;
  const embedUrl  = `https://www.youtube.com/embed/${videoId}?autoplay=1&rel=0&modestbranding=1&playsinline=1`;

  return (
    <div className="relative rounded-2xl overflow-hidden border border-pf-border bg-pf-surface">
      <div
        className="absolute inset-0 scale-110 blur-3xl opacity-25 pointer-events-none"
        style={{ backgroundImage: `url(${thumbnail})`, backgroundSize: 'cover', backgroundPosition: 'center' }}
      />
      <div className="relative flex flex-col items-center py-6 px-4">
        <div
          className="w-full max-w-[260px] overflow-hidden rounded-[28px] bg-black shadow-[0_20px_60px_rgba(0,0,0,0.6)] border border-white/10"
          style={{ aspectRatio: '9 / 16' }}
        >
          {loaded ? (
            <iframe
              src={embedUrl}
              title={title}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              className="w-full h-full"
            />
          ) : (
            <button type="button" onClick={() => setLoaded(true)} className="relative w-full h-full group block">
              <img
                src={thumbnail}
                alt={title}
                className="absolute inset-0 w-full h-full object-cover"
                onError={(e) => {
                  (e.target as HTMLImageElement).src = `https://img.youtube.com/vi/${videoId}/mqdefault.jpg`;
                }}
              />
              <div className="absolute inset-0 bg-black/30 group-hover:bg-black/15 transition-colors" />
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-16 h-16 rounded-full bg-red-600/90 group-hover:bg-red-500 flex items-center justify-center shadow-2xl transition-all duration-200 group-hover:scale-110">
                  <Play size={28} className="text-white ml-1" fill="currentColor" />
                </div>
              </div>
              <div className="absolute top-3 left-3">
                <span className="px-2 py-0.5 rounded-md bg-black/70 backdrop-blur text-white text-[10px] font-semibold tracking-wide">
                  Shorts
                </span>
              </div>
            </button>
          )}
        </div>
        <p className="mt-3 text-xs text-pf-text-muted text-center">
          {loaded ? 'Нажмите на видео для управления' : 'Нажмите, чтобы посмотреть трейлер'}
        </p>
      </div>
    </div>
  );
}

// ─── Game Cover ───────────────────────────────────────────────────────

function GameCover({ coverUrl, title }: { coverUrl: string; title: string }) {
  const [imgError, setImgError] = useState(false);
  const hasImage = !imgError && coverUrl && (coverUrl.startsWith('data:') || coverUrl.startsWith('http'));

  return (
    <div className="aspect-[16/9] rounded-xl overflow-hidden bg-pf-surface border border-pf-border">
      {hasImage ? (
        <img
          src={coverUrl}
          alt={title}
          className="w-full h-full object-cover"
          onError={() => setImgError(true)}
        />
      ) : (
        <div className="w-full h-full bg-gradient-to-br from-pf-accent/20 via-purple-600/10 to-transparent flex items-center justify-center">
          <span className="text-8xl font-black text-pf-accent-light/20">{title[0]}</span>
        </div>
      )}
    </div>
  );
}

// ─── Screenshot Lightbox ──────────────────────────────────────────────

function ScreenshotLightbox({
  screenshots,
  initialIndex,
  onClose,
}: {
  screenshots: string[];
  initialIndex: number;
  onClose: () => void;
}) {
  const [currentIndex, setCurrentIndex] = useState(initialIndex);
  const [showThumbs, setShowThumbs] = useState(true);

  const goNext = useCallback(
    () => setCurrentIndex((p) => (p + 1) % screenshots.length),
    [screenshots.length],
  );
  const goPrev = useCallback(
    () => setCurrentIndex((p) => (p - 1 + screenshots.length) % screenshots.length),
    [screenshots.length],
  );

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape')     onClose();
      if (e.key === 'ArrowRight') goNext();
      if (e.key === 'ArrowLeft')  goPrev();
    };
    document.addEventListener('keydown', handleKeyDown);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = '';
    };
  }, [onClose, goNext, goPrev]);

  const currentSrc   = screenshots[currentIndex];
  const isValidImage = currentSrc && (currentSrc.startsWith('data:') || currentSrc.startsWith('http'));

  // Свайп для мобильных
  const touchStartX = useRef<number | null>(null);
  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  };
  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const diff = e.changedTouches[0].clientX - touchStartX.current;
    if (Math.abs(diff) > 50) {
      if (diff < 0) goNext();
      else goPrev();
    }
    touchStartX.current = null;
  };

  return (
    <div className="fixed inset-0 z-50 bg-black flex flex-col">
      {/* Верхняя панель */}
      <div className="absolute top-0 left-0 right-0 z-20 flex items-center justify-between px-4 py-3">
        <div className="px-3 py-1.5 rounded-lg bg-black/60 backdrop-blur text-white text-sm font-medium">
          {currentIndex + 1} / {screenshots.length}
        </div>
        <button
          onClick={onClose}
          className="p-2 rounded-lg bg-black/60 backdrop-blur hover:bg-white/20 text-white transition-colors"
        >
          <X size={24} />
        </button>
      </div>

      {/* Основная область с картинкой */}
      <div
        className="flex-1 flex items-center justify-center relative"
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        onClick={() => setShowThumbs((v) => !v)}
      >
        {/* Стрелка влево */}
        {screenshots.length > 1 && (
          <button
            onClick={(e) => { e.stopPropagation(); goPrev(); }}
            className="absolute left-2 md:left-4 z-10 p-2 md:p-3 rounded-full
                       bg-black/50 hover:bg-white/20 text-white transition-all
                       hover:scale-110"
          >
            <ChevronLeft size={28} />
          </button>
        )}

        {/* Картинка — занимает весь доступный экран */}
        <div
          className="w-full h-full flex items-center justify-center"
          onClick={(e) => e.stopPropagation()}
        >
          {isValidImage ? (
            <img
              src={currentSrc}
              alt={`Скриншот ${currentIndex + 1}`}
              className="w-full h-full object-contain select-none"
              draggable={false}
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-pf-text-muted text-lg">
              Скриншот {currentIndex + 1}
            </div>
          )}
        </div>

        {/* Стрелка вправо */}
        {screenshots.length > 1 && (
          <button
            onClick={(e) => { e.stopPropagation(); goNext(); }}
            className="absolute right-2 md:right-4 z-10 p-2 md:p-3 rounded-full
                       bg-black/50 hover:bg-white/20 text-white transition-all
                       hover:scale-110"
          >
            <ChevronRight size={28} />
          </button>
        )}
      </div>

      {/* Нижняя лента миниатюр */}
      {screenshots.length > 1 && showThumbs && (
        <div className="absolute bottom-0 left-0 right-0 z-20 flex justify-center pb-4 pt-2
                        bg-gradient-to-t from-black/80 to-transparent">
          <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-black/60 backdrop-blur
                          overflow-x-auto max-w-[90vw]">
            {screenshots.map((src, i) => {
              const isValid = src && (src.startsWith('data:') || src.startsWith('http'));
              return (
                <button
                  key={i}
                  onClick={(e) => { e.stopPropagation(); setCurrentIndex(i); }}
                  className={`relative w-16 h-9 rounded-md overflow-hidden border-2 transition-all
                              flex-shrink-0 ${
                    i === currentIndex
                      ? 'border-pf-accent scale-110 shadow-lg shadow-pf-accent/30'
                      : 'border-transparent opacity-60 hover:opacity-100'
                  }`}
                >
                  {isValid ? (
                    <img src={src} alt={`Превью ${i + 1}`} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full bg-pf-surface-light flex items-center justify-center
                                    text-[8px] text-pf-text-muted">
                      {i + 1}
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Screenshots Strip ────────────────────────────────────────────────

function ScreenshotsGrid({ screenshots }: { screenshots: string[] }) {
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  if (screenshots.length === 0) return null;

  const scroll = (dir: 'left' | 'right') => {
    if (!scrollRef.current) return;
    const amount = scrollRef.current.clientWidth * 0.75;
    scrollRef.current.scrollBy({ left: dir === 'right' ? amount : -amount, behavior: 'smooth' });
  };

  return (
    <>
      <div>
        <h2 className="text-xl font-bold mb-4">
          Скриншоты
          <span className="ml-2 text-sm font-normal text-pf-text-muted">
            ({screenshots.length})
          </span>
        </h2>

        <div className="relative group/strip">
          {screenshots.length > 2 && (
            <button
              onClick={() => scroll('left')}
              className="absolute left-0 top-1/2 -translate-y-1/2 z-10
                         w-8 h-8 rounded-full bg-black/70 hover:bg-black/90
                         text-white flex items-center justify-center
                         opacity-0 group-hover/strip:opacity-100 transition-opacity
                         -translate-x-3 shadow-lg"
            >
              <ChevronLeft size={18} />
            </button>
          )}

          <div
            ref={scrollRef}
            className="flex gap-3 overflow-x-auto pb-2 scroll-smooth"
            style={{ scrollbarWidth: 'thin' }}
          >
            {screenshots.map((src, i) => {
              const isValid = src && (src.startsWith('data:') || src.startsWith('http'));
              return (
                <button
                  key={i}
                  onClick={() => setLightboxIndex(i)}
                  className="flex-shrink-0 w-56 aspect-[16/9] rounded-lg overflow-hidden
                             bg-pf-surface-light border border-pf-border
                             group relative cursor-pointer
                             hover:border-pf-accent/60 transition-all duration-200
                             hover:shadow-lg hover:shadow-pf-accent/10"
                >
                  {isValid ? (
                    <>
                      <img
                        src={src}
                        alt={`Скриншот ${i + 1}`}
                        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-black/0 group-hover:bg-black/35
                                      transition-colors flex items-center justify-center">
                        <div className="w-9 h-9 rounded-full bg-white/20 backdrop-blur-sm
                                        flex items-center justify-center
                                        opacity-0 group-hover:opacity-100 transition-opacity">
                          <Maximize2 size={16} className="text-white" />
                        </div>
                      </div>
                    </>
                  ) : (
                    <div className="w-full h-full flex items-center justify-center
                                    text-pf-text-muted text-xs">
                      Скриншот {i + 1}
                    </div>
                  )}

                  <div className="absolute bottom-1.5 left-1.5
                                  px-1.5 py-0.5 rounded bg-black/60
                                  text-white text-[10px] font-medium">
                    {i + 1}
                  </div>
                </button>
              );
            })}
          </div>

          {screenshots.length > 2 && (
            <button
              onClick={() => scroll('right')}
              className="absolute right-0 top-1/2 -translate-y-1/2 z-10
                         w-8 h-8 rounded-full bg-black/70 hover:bg-black/90
                         text-white flex items-center justify-center
                         opacity-0 group-hover/strip:opacity-100 transition-opacity
                         translate-x-3 shadow-lg"
            >
              <ChevronRight size={18} />
            </button>
          )}
        </div>

        <p className="text-xs text-pf-text-muted mt-2 text-center">
          Нажмите на скриншот, чтобы открыть на весь экран
        </p>
      </div>

      {lightboxIndex !== null && (
        <ScreenshotLightbox
          screenshots={screenshots}
          initialIndex={lightboxIndex}
          onClose={() => setLightboxIndex(null)}
        />
      )}
    </>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────

export default function GamePage() {
  const params = useParams();
  const router = useRouter();
  const slug   = params.slug as string;
  const { user, isAuthenticated, fetchProfile } = useAuthStore();

  const [game, setGame]                 = useState<Game | null>(null);
  const [reviews, setReviews]           = useState<Review[]>([]);
  const [isLoading, setIsLoading]       = useState(true);
  const [isPurchasing, setIsPurchasing] = useState(false);
  const [isOwned, setIsOwned]           = useState(false);
  const [expiresAt, setExpiresAt]       = useState<string | null>(null);
  const [openPatchId, setOpenPatchId]   = useState<string | null>(null);

  useEffect(() => {
    loadGame();
    loadReviews();
    if (isAuthenticated) checkOwnership();
  }, [slug, isAuthenticated]);

  const loadGame = async () => {
    try {
      const { data } = await gamesAPI.getBySlug(slug);
      setGame(data);
      if (data.patches?.length > 0) setOpenPatchId(data.patches[0].id);
    } catch {
      router.push('/store');
    } finally {
      setIsLoading(false);
    }
  };

  const loadReviews = async () => {
    try {
      const { data } = await reviewsAPI.getByGame(slug);
      setReviews(data.reviews);
    } catch { /* ignore */ }
  };

  const checkOwnership = async () => {
    try {
      const { data } = await transactionsAPI.getLibrary();
      const owned = data.find((ug: any) => ug.game.slug === slug);
      setIsOwned(!!owned);
      setExpiresAt(owned?.expiresAt ?? null);
    } catch { /* ignore */ }
  };

  const handlePurchase = async () => {
    if (!isAuthenticated) { router.push('/login'); return; }
    setIsPurchasing(true);
    try {
      const { data } = await transactionsAPI.purchaseGame(slug);
      toast.success(data.message);
      setIsOwned(true);
      await checkOwnership();
      await fetchProfile();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Ошибка покупки');
    } finally {
      setIsPurchasing(false);
    }
  };

  if (isLoading || !game) {
    return (
      <div className="page-container py-8">
        <div className="animate-pulse space-y-4">
          <div className="h-8 w-48 bg-pf-surface-light rounded" />
          <div className="h-[400px] bg-pf-surface-light rounded-xl" />
        </div>
      </div>
    );
  }

  const playTimeLabel =
    game.avgPlayTime >= 60
      ? `~${Math.floor(game.avgPlayTime / 60)}ч${game.avgPlayTime % 60 > 0 ? ` ${game.avgPlayTime % 60}м` : ''}`
      : `~${game.avgPlayTime} мин`;

  const isExpiringSoon =
    expiresAt && new Date(expiresAt).getTime() - Date.now() < 3 * 86400000;

  const userHasFullAccess  = user ? hasUserFullAccess(user.role, user.isPremium) : false;
  const canPlayEarlyAccess = user ? hasEarlyAccess(user.role) : false;

  return (
    <div className="page-container py-8">
      <Link
        href="/store"
        className="inline-flex items-center gap-2 text-pf-text-muted hover:text-pf-text transition-colors mb-6"
      >
        <ArrowLeft size={16} />
        Назад в магазин
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

        {/* ── Левая колонка ─────────────────────────────── */}
        <div className="lg:col-span-2 space-y-6">

          <GameCover coverUrl={game.coverUrl} title={game.title} />
          <ScreenshotsGrid screenshots={game.screenshots} />

          {/* Описание */}
          <div className="steam-card p-6">
            <h2 className="text-xl font-bold mb-4">Об игре</h2>
            <p className="text-pf-text-secondary leading-relaxed whitespace-pre-line">
              {game.description}
            </p>
          </div>

          {/* Список обновлений */}
          {game.patches && game.patches.length > 0 && (
            <div className="steam-card p-6">
              <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
                <RefreshCw size={20} className="text-pf-accent-light" />
                Список обновлений
              </h2>
              <div className="space-y-2">
                {game.patches.map((patch) => (
                  <div key={patch.id} className="border border-pf-border rounded-lg overflow-hidden">
                    <button
                      onClick={() => setOpenPatchId(openPatchId === patch.id ? null : patch.id)}
                      className="w-full flex items-center justify-between px-4 py-3 hover:bg-pf-surface-light transition-colors"
                    >
                      <div className="flex items-center gap-3">
                        <span className="text-xs font-mono text-pf-accent-light bg-pf-accent/10 px-2 py-0.5 rounded border border-pf-accent/20">
                          v{patch.version}
                        </span>
                        <span className="font-medium text-sm">{patch.title}</span>
                      </div>
                      <div className="flex items-center gap-2 text-pf-text-muted">
                        <span className="text-xs">{formatDate(patch.createdAt)}</span>
                        {openPatchId === patch.id ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                      </div>
                    </button>
                    {openPatchId === patch.id && (
                      <div className="px-4 pb-4 pt-2 border-t border-pf-border bg-pf-darker/50">
                        <pre className="text-sm text-pf-text-secondary whitespace-pre-wrap font-sans leading-relaxed">
                          {patch.content}
                        </pre>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Отзывы */}
          <div className="space-y-4">
            <h2 className="text-xl font-bold">Отзывы</h2>

            <ReviewSummary
              totalReviews={game.totalReviews}
              positivePercent={game.positivePercent || 0}
              positiveReviews={game.positiveReviews || 0}
              negativeReviews={game.negativeReviews || 0}
            />

            {isAuthenticated && isOwned && (
              <ReviewForm gameSlug={slug} onReviewSubmitted={loadReviews} />
            )}

            {isAuthenticated && !isOwned && (
              <div className="steam-card p-5">
                <p className="text-sm text-pf-text-muted text-center">
                  💬 Оставить отзыв могут только игроки, у которых есть эта игра в библиотеке
                </p>
              </div>
            )}

            {!isAuthenticated && (
              <div className="steam-card p-5">
                <p className="text-sm text-pf-text-muted text-center">
                  <Link href="/login" className="text-pf-accent-light hover:underline">
                    Войдите
                  </Link>
                  , чтобы оставить отзыв
                </p>
              </div>
            )}

            <div className="space-y-3">
              {reviews.map((review) => (
                <ReviewCard key={review.id} review={review} />
              ))}
            </div>
          </div>
        </div>

        {/* ── Правая колонка ────────────────────────────── */}
        <div className="space-y-4">

          {/* Название и покупка */}
          <div className="steam-card p-6">
            <h1 className="text-2xl font-bold mb-2">{game.title}</h1>
            <p className="text-pf-text-secondary text-sm mb-4">{game.shortDesc}</p>

            <div className="flex flex-wrap gap-2 mb-4">
              <Badge variant="genre">{GENRE_LABELS[game.genre]}</Badge>
              {game.tags.map((tag) => (
                <Badge key={tag}>{tag}</Badge>
              ))}
            </div>

            {game.isEarlyAccess && (
              <div className="mb-4">
                <EarlyAccessBanner canPlay={canPlayEarlyAccess} />
              </div>
            )}

            <div className="border-t border-pf-border pt-4">
              {isOwned ? (
                <div className="space-y-3">
                  <div className="flex items-center gap-2 text-pf-positive">
                    <CheckCircle size={18} />
                    <span className="font-medium">В вашей библиотеке</span>
                  </div>

                  {expiresAt && (
                    <div className={`flex items-center gap-2 text-sm px-3 py-2 rounded-lg border ${
                      isExpiringSoon
                        ? 'bg-red-500/10 border-red-500/30 text-red-300'
                        : 'bg-pf-surface-light border-pf-border text-pf-text-muted'
                    }`}>
                      <Clock size={14} className="flex-shrink-0" />
                      <span>
                        Аренда до{' '}
                        <span className={`font-medium ${isExpiringSoon ? 'text-red-200' : 'text-pf-text'}`}>
                          {new Date(expiresAt).toLocaleDateString('ru-RU', {
                            day: 'numeric', month: 'long', year: 'numeric',
                          })}
                        </span>
                      </span>
                    </div>
                  )}

                  {game.isEarlyAccess && !canPlayEarlyAccess ? (
                    <div className="w-full px-4 py-3 rounded-lg bg-pf-surface border border-pf-border text-pf-text-muted text-sm text-center">
                      🔒 Игра в раннем доступе — ожидайте релиза
                    </div>
                  ) : (
                    <Link href={`/play/${game.slug}`} className="block">
                      <Button className="w-full gap-2" size="lg">
                        <Play size={18} />
                        Играть
                      </Button>
                    </Link>
                  )}

                  {!game.isFree && !userHasFullAccess && expiresAt && (
                    <Button
                      onClick={handlePurchase}
                      isLoading={isPurchasing}
                      variant="secondary"
                      className="w-full gap-2"
                      size="sm"
                    >
                      <RefreshCw size={14} />
                      Продлить на 30 дней ({formatSparks(game.price)} Sparks)
                    </Button>
                  )}
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-pf-text-muted">Цена:</span>
                    {game.isFree ? (
                      <span className="text-xl font-bold text-pf-positive">Бесплатно</span>
                    ) : (
                      <div className="flex items-center gap-1">
                        <Zap size={20} className="text-pf-spark" />
                        <span className="text-xl font-bold text-pf-spark">
                          {formatSparks(game.price)}
                        </span>
                      </div>
                    )}
                  </div>

                  {!game.isFree && user && userHasFullAccess && (
                    <FreeAccessBadge role={user.role} />
                  )}

                  {game.isEarlyAccess && user && !canPlayEarlyAccess ? (
                    <div className="w-full px-4 py-3 rounded-lg bg-pf-surface border border-pf-border text-pf-text-muted text-sm text-center">
                      🔒 Доступ к игре откроется после релиза
                    </div>
                  ) : (
                    <>
                      <Button
                        onClick={handlePurchase}
                        isLoading={isPurchasing}
                        className="w-full gap-2"
                        size="lg"
                        variant={game.isFree ? 'primary' : 'spark'}
                      >
                        <ShoppingCart size={18} />
                        {game.isFree ? 'Добавить в библиотеку' : 'Арендовать на 30 дней'}
                      </Button>

                      {!game.isFree && user && !userHasFullAccess && (
                        <p className="text-xs text-pf-text-muted text-center">
                          🗓 Доступ на 30 дней · можно продлить в любой момент
                        </p>
                      )}

                      {!game.isFree && !user && (
                        <p className="text-xs text-pf-text-muted text-center">
                          🗓 Доступ на 30 дней · можно продлить в любой момент
                        </p>
                      )}

                      {!game.isFree && user && !userHasFullAccess && user.sparks < game.price && (
                        <p className="text-xs text-pf-negative text-center">
                          Не хватает {game.price - user.sparks} Sparks
                        </p>
                      )}
                    </>
                  )}

                  {game.isEarlyAccess && !user && (
                    <p className="text-xs text-pf-text-muted text-center">
                      🔒 Войдите с Premium, Tester, Moderator или Developer аккаунтом для доступа
                    </p>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Информация */}
          <div className="steam-card p-5 space-y-3">
            <h3 className="font-semibold text-sm text-pf-text-muted uppercase tracking-wider">
              Информация
            </h3>
            <div className="flex items-center justify-between text-sm">
              <span className="text-pf-text-muted">Жанр</span>
              <span>{GENRE_LABELS[game.genre]}</span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-pf-text-muted">Версия</span>
              <span className="font-mono text-pf-accent-light">v{game.version}</span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-pf-text-muted">Статус</span>
              {game.isEarlyAccess ? (
                <span className="text-amber-300 font-medium">🚀 Ранний доступ</span>
              ) : (
                <span className="text-pf-positive font-medium">✅ Выпущена</span>
              )}
            </div>
            <div className="flex items-center justify-between text-sm">
              <div className="flex items-center gap-1 text-pf-text-muted">
                <Users size={14} />
                Прохождений
              </div>
              <span>{game.totalPlays}</span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <div className="flex items-center gap-1 text-pf-text-muted">
                <Clock size={14} />
                Время
              </div>
              <span>{playTimeLabel}</span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-pf-text-muted">Выпущено</span>
              <span>{formatDate(game.createdAt)}</span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <div className="flex items-center gap-1 text-pf-text-muted">
                <RefreshCw size={14} />
                Обновлено
              </div>
              <span>{formatDate(game.updatedAt)}</span>
            </div>
          </div>

          {game.youtubeVideoId && (
            <div className="steam-card p-4">
              <p className="text-xs font-medium text-pf-text-muted uppercase tracking-wider mb-3">
                Shorts-трейлер
              </p>
              <YouTubeShortsEmbed
                videoId={game.youtubeVideoId}
                title={`${game.title} — трейлер`}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}