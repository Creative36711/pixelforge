import { Game } from '@/types';
import { GameCard } from './GameCard';
import { Skeleton } from '@/components/ui/Skeleton';

interface GameGridProps {
  games: Game[];
  isLoading?: boolean;
  variant?: 'grid' | 'list';
}

export function GameGrid({ games, isLoading, variant = 'grid' }: GameGridProps) {
  if (isLoading) {
    return (
      <div
        className={
          variant === 'grid'
            ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4'
            : 'space-y-3'
        }
      >
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="steam-card overflow-hidden">
            <Skeleton className="aspect-[16/9]" />
            <div className="p-4 space-y-2">
              <Skeleton className="h-5 w-3/4" />
              <Skeleton className="h-4 w-1/2" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (games.length === 0) {
    return (
      <div className="text-center py-16">
        <p className="text-pf-text-muted text-lg">Игры не найдены</p>
        <p className="text-pf-text-muted text-sm mt-1">
          Попробуйте изменить параметры поиска
        </p>
      </div>
    );
  }

  return (
    <div
      className={
        variant === 'grid'
          ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4'
          : 'space-y-3'
      }
    >
      {games.map((game) => (
        <GameCard key={game.id} game={game} variant={variant} />
      ))}
    </div>
  );
}