import Link from 'next/link';
import { Zap, ThumbsUp, Play } from 'lucide-react';
import { Game, GENRE_LABELS } from '@/types';
import { Badge } from '@/components/ui/Badge';
import { cn, formatSparks, getPositiveRatingLabel } from '@/lib/utils';

interface GameCardProps {
  game: Game;
  variant?: 'grid' | 'list';
}

export function GameCard({ game, variant = 'grid' }: GameCardProps) {
  const ratingInfo = getPositiveRatingLabel(game.avgRating);

  const hasImage =
    game.coverUrl &&
    (game.coverUrl.startsWith('data:') || game.coverUrl.startsWith('http'));

  // ─── List variant ──────────────────────────────────────
  if (variant === 'list') {
    return (
      <Link href={`/store/${game.slug}`}>
        <div className="steam-card flex gap-4 p-3 group">
          {/* Обложка */}
          <div className="relative w-[200px] h-[113px] rounded-md overflow-hidden
                          flex-shrink-0 bg-pf-surface-light">
            {hasImage ? (
              <img
                src={game.coverUrl}
                alt={game.title}
                className="w-full h-full object-cover"
                onError={(e) => {
                  const img = e.target as HTMLImageElement;
                  img.style.display = 'none';
                  const parent = img.parentElement;
                  if (parent && !parent.querySelector('.cover-fallback')) {
                    const div = document.createElement('div');
                    div.className =
                      'cover-fallback absolute inset-0 bg-gradient-to-br from-pf-accent/20 to-transparent flex items-center justify-center';
                    div.innerHTML = `<span class="text-2xl font-bold text-pf-accent-light opacity-40">${game.title[0]}</span>`;
                    parent.appendChild(div);
                  }
                }}
              />
            ) : (
              <div className="absolute inset-0 bg-gradient-to-br from-pf-accent/20
                              to-transparent flex items-center justify-center">
                <span className="text-2xl font-bold text-pf-accent-light opacity-40">
                  {game.title[0]}
                </span>
              </div>
            )}
            {/* Hover overlay */}
            <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30
                            transition-colors flex items-center justify-center">
              <Play
                size={24}
                className="text-white opacity-0 group-hover:opacity-100 transition-opacity"
              />
            </div>

            {/* ✅ Бейдж раннего доступа поверх обложки (list) */}
            {game.isEarlyAccess && (
              <div className="absolute top-1.5 left-1.5 z-10">
                <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full
                                 text-[10px] font-bold bg-amber-500 text-white
                                 shadow-lg shadow-black/30">
                  🚀 Ранний доступ
                </span>
              </div>
            )}
          </div>

          {/* Инфо */}
          <div className="flex-1 min-w-0">
            <h3 className="font-semibold text-pf-text group-hover:text-pf-accent-light
                           transition-colors truncate">
              {game.title}
            </h3>
            <p className="text-xs text-pf-text-muted mt-1 line-clamp-2">
              {game.shortDesc}
            </p>
            <div className="flex items-center gap-2 mt-2 flex-wrap">
              <Badge variant="genre">{GENRE_LABELS[game.genre]}</Badge>
              {game.tags.slice(0, 2).map((tag) => (
                <Badge key={tag}>{tag}</Badge>
              ))}
            </div>
          </div>

          {/* Цена и рейтинг */}
          <div className="flex flex-col items-end justify-between flex-shrink-0">
            {game.totalReviews > 0 && (
              <div className="flex items-center gap-1">
                <ThumbsUp size={12} className={ratingInfo.color} />
                <span className={cn('text-xs', ratingInfo.color)}>
                  {Math.round(game.avgRating)}%
                </span>
              </div>
            )}
            <div className="flex flex-col items-end gap-1">
              {game.isFree ? (
                <span className="inline-flex items-center px-2.5 py-1 rounded-full
                                 text-xs font-bold bg-green-500 text-white shadow-md">
                  Бесплатно
                </span>
              ) : (
                <div className="flex items-center gap-1">
                  <Zap size={14} className="text-pf-spark" />
                  <span className="font-bold text-pf-spark">
                    {formatSparks(game.price)}
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>
      </Link>
    );
  }

  // ─── Grid variant ──────────────────────────────────────
  return (
    <Link href={`/store/${game.slug}`}>
      <div className="steam-card overflow-hidden group">
        {/* Обложка */}
        <div className="relative aspect-[16/9] bg-pf-surface-light overflow-hidden">
          {hasImage ? (
            <img
              src={game.coverUrl}
              alt={game.title}
              className="w-full h-full object-cover transition-transform duration-300
                         group-hover:scale-105"
              onError={(e) => {
                const img = e.target as HTMLImageElement;
                img.style.display = 'none';
                const parent = img.parentElement;
                if (parent && !parent.querySelector('.cover-fallback')) {
                  const div = document.createElement('div');
                  div.className =
                    'cover-fallback absolute inset-0 bg-gradient-to-br from-pf-accent/20 via-transparent to-pf-surface flex items-center justify-center';
                  div.innerHTML = `<span class="text-5xl font-black text-pf-accent-light/20">${game.title[0]}</span>`;
                  parent.appendChild(div);
                }
              }}
            />
          ) : (
            <div className="absolute inset-0 bg-gradient-to-br from-pf-accent/20
                            via-transparent to-pf-surface flex items-center justify-center">
              <span className="text-5xl font-black text-pf-accent-light/20">
                {game.title[0]}
              </span>
            </div>
          )}

          {/* Hover overlay */}
          <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40
                          transition-all duration-300 flex items-center justify-center">
            <div className="w-12 h-12 rounded-full bg-pf-accent/80 flex items-center
                            justify-center scale-0 group-hover:scale-100
                            transition-transform duration-300">
              <Play size={20} className="text-white ml-0.5" />
            </div>
          </div>

          {/* ✅ Бейджи поверх обложки — бесплатно и/или ранний доступ */}
          <div className="absolute top-2 left-2 z-10 flex flex-col gap-1">
            {game.isFree && (
              <span className="inline-flex items-center px-2.5 py-1 rounded-full
                               text-xs font-bold bg-green-500 text-white
                               shadow-lg shadow-black/30">
                Бесплатно
              </span>
            )}
            {game.isEarlyAccess && (
              <span className="inline-flex items-center gap-0.5 px-2.5 py-1 rounded-full
                               text-xs font-bold bg-amber-500 text-white
                               shadow-lg shadow-black/30">
                🚀 Ранний доступ
              </span>
            )}
          </div>
        </div>

        {/* Контент */}
        <div className="p-4">
          <h3 className="font-semibold text-pf-text group-hover:text-pf-accent-light
                         transition-colors truncate">
            {game.title}
          </h3>

          <div className="flex items-center gap-2 mt-2">
            <Badge variant="genre">{GENRE_LABELS[game.genre]}</Badge>
            {game.tags.slice(0, 1).map((tag) => (
              <Badge key={tag}>{tag}</Badge>
            ))}
          </div>

          <div className="flex items-center justify-between mt-3 pt-3 border-t border-pf-border">
            {/* Рейтинг */}
            <div className="flex items-center gap-1">
              {game.totalReviews > 0 ? (
                <>
                  <ThumbsUp size={14} className={ratingInfo.color} />
                  <span className={cn('text-xs font-medium', ratingInfo.color)}>
                    {Math.round(game.avgRating)}%
                  </span>
                </>
              ) : (
                <span className="text-xs text-pf-text-muted">Нет оценок</span>
              )}
            </div>

            {/* Цена */}
            {!game.isFree && (
              <div className="flex items-center gap-1">
                <Zap size={14} className="text-pf-spark" />
                <span className="font-bold text-pf-spark text-sm">
                  {formatSparks(game.price)}
                </span>
              </div>
            )}
          </div>
        </div>
      </div>
    </Link>
  );
}