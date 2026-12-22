'use client';

import Link from 'next/link';
import { Play, Zap, Star } from 'lucide-react';
import { Game, GENRE_LABELS } from '@/types';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { formatSparks } from '@/lib/utils';

interface FeaturedBannerProps {
  game: Game;
}

export function FeaturedBanner({ game }: FeaturedBannerProps) {
  const hasImage =
    game.coverUrl &&
    (game.coverUrl.startsWith('data:') || game.coverUrl.startsWith('http'));

  return (
    <div className="relative rounded-2xl overflow-hidden bg-gradient-to-r
                    from-pf-surface via-pf-surface-light to-pf-surface border border-pf-border">

      {/* Фоновое размытие из обложки (если есть) */}
      {hasImage && (
        <div
          className="absolute inset-0 scale-110 blur-2xl opacity-20 pointer-events-none"
          style={{
            backgroundImage: `url(${game.coverUrl})`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
          }}
        />
      )}

      {/* Декоративные круги */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-24 -right-24 w-96 h-96 bg-pf-accent/10 rounded-full blur-3xl" />
        <div className="absolute -bottom-24 -left-24 w-96 h-96 bg-purple-600/10 rounded-full blur-3xl" />
      </div>

      <div className="relative flex flex-col md:flex-row items-center gap-8 p-8 md:p-12">

        {/* Обложка */}
        <div className="w-full md:w-[400px] aspect-[16/9] rounded-xl overflow-hidden
                        bg-pf-darker flex-shrink-0 shadow-2xl">
          {hasImage ? (
            <img
              src={game.coverUrl}
              alt={game.title}
              className="w-full h-full object-cover"
              onError={(e) => {
                const img = e.target as HTMLImageElement;
                img.style.display = 'none';
                const parent = img.parentElement;
                if (parent) {
                  parent.innerHTML = `
                    <div class="w-full h-full bg-gradient-to-br from-pf-accent/30 via-purple-600/20 to-transparent flex items-center justify-center">
                      <span class="text-7xl font-black text-pf-accent-light/30">${game.title[0]}</span>
                    </div>
                  `;
                }
              }}
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-pf-accent/30 via-purple-600/20 to-transparent flex items-center justify-center">
              <span className="text-7xl font-black text-pf-accent-light/30">
                {game.title[0]}
              </span>
            </div>
          )}
        </div>

        {/* Контент */}
        <div className="flex-1 text-center md:text-left">
          <div className="flex items-center gap-2 justify-center md:justify-start mb-3">
            <Badge variant="accent">Рекомендуем</Badge>
            <Badge variant="genre">{GENRE_LABELS[game.genre]}</Badge>
          </div>

          <h2 className="text-3xl md:text-4xl font-black mb-3">{game.title}</h2>

          <p className="text-pf-text-secondary mb-6 max-w-lg">{game.shortDesc}</p>

          <div className="flex items-center gap-4 justify-center md:justify-start">
            <Link href={`/store/${game.slug}`}>
              <Button size="lg" className="gap-2">
                <Play size={18} />
                Подробнее
              </Button>
            </Link>

            <div className="flex items-center gap-2">
              {game.isFree ? (
                <span className="text-lg font-bold text-pf-positive">Бесплатно</span>
              ) : (
                <div className="flex items-center gap-1">
                  <Zap size={20} className="text-pf-spark" />
                  <span className="text-xl font-bold text-pf-spark">
                    {formatSparks(game.price)}
                  </span>
                </div>
              )}
            </div>
          </div>

          {game.totalReviews > 0 && (
            <div className="flex items-center gap-2 mt-4 justify-center md:justify-start">
              <Star size={14} className="text-yellow-400" />
              <span className="text-sm text-pf-text-secondary">
                {Math.round(game.avgRating)}% положительных отзывов ({game.totalReviews})
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}