// frontend/src/app/store/page.tsx

'use client';

import { Suspense, useEffect, useState, useCallback } from 'react';
import { useSearchParams } from 'next/navigation';
import { Game, Genre } from '@/types';
import { gamesAPI } from '@/lib/api';
import { GameGrid } from '@/components/games/GameGrid';
import { GameFilters } from '@/components/games/GameFilters';
import { Button } from '@/components/ui/Button';

function StorePageContent() {
  const searchParams = useSearchParams();

  const [games, setGames] = useState<Game[]>([]);
  const [tags, setTags] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  // ✅ Читаем genre из URL-параметра
  const genreParam = searchParams.get('genre') as Genre | null;
  const [selectedGenre, setSelectedGenre] = useState<Genre | null>(genreParam);
  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  const [sortBy, setSortBy] = useState(searchParams.get('sortBy') || 'newest');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  const searchQuery = searchParams.get('search') || '';

  // ✅ Синхронизируем genre и sortBy при смене URL
  useEffect(() => {
    const g = searchParams.get('genre') as Genre | null;
    setSelectedGenre(g);
    setSortBy(searchParams.get('sortBy') || 'newest');
  }, [searchParams]);

  const loadGames = useCallback(async () => {
    setIsLoading(true);
    try {
      const params: Record<string, any> = {
        page,
        limit: 20,
        sortBy,
      };

      if (selectedGenre) params.genre = selectedGenre;
      if (selectedTag) params.tag = selectedTag;
      if (searchQuery) params.search = searchQuery;

      const { data } = await gamesAPI.getAll(params);
      setGames(data.games);
      setTotalPages(data.totalPages);
    } catch (error) {
      console.error('Failed to load games:', error);
    } finally {
      setIsLoading(false);
    }
  }, [page, sortBy, selectedGenre, selectedTag, searchQuery]);

  const loadTags = async () => {
    try {
      const { data } = await gamesAPI.getTags();
      setTags(data);
    } catch (error) {
      console.error('Failed to load tags:', error);
    }
  };

  useEffect(() => {
    loadTags();
  }, []);

  useEffect(() => {
    setPage(1);
  }, [selectedGenre, selectedTag, sortBy, searchQuery]);

  useEffect(() => {
    loadGames();
  }, [loadGames]);

  return (
    <div className="page-container py-8">
      <div className="mb-6">
        <h1 className="text-3xl font-bold">
          {searchQuery ? `Поиск: "${searchQuery}"` : 'Магазин игр'}
        </h1>
        <p className="text-pf-text-muted mt-1">
          Открывай уникальные миры
        </p>
      </div>

      <div className="mb-6">
        <GameFilters
          selectedGenre={selectedGenre}
          selectedTag={selectedTag}
          sortBy={sortBy}
          viewMode={viewMode}
          availableTags={tags}
          onGenreChange={setSelectedGenre}
          onTagChange={setSelectedTag}
          onSortChange={setSortBy}
          onViewModeChange={setViewMode}
        />
      </div>

      <GameGrid games={games} isLoading={isLoading} variant={viewMode} />

      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 mt-8">
          <Button
            variant="secondary"
            size="sm"
            disabled={page <= 1}
            onClick={() => setPage((p) => p - 1)}
          >
            Назад
          </Button>
          <span className="text-sm text-pf-text-muted px-4">
            {page} / {totalPages}
          </span>
          <Button
            variant="secondary"
            size="sm"
            disabled={page >= totalPages}
            onClick={() => setPage((p) => p + 1)}
          >
            Далее
          </Button>
        </div>
      )}
    </div>
  );
}

function StorePageFallback() {
  return (
    <div className="page-container py-8">
      <div className="mb-6">
        <div className="h-10 w-56 bg-pf-surface-light rounded animate-pulse mb-2" />
        <div className="h-5 w-64 bg-pf-surface-light rounded animate-pulse" />
      </div>

      <div className="mb-6 h-24 bg-pf-surface-light rounded animate-pulse" />

      <GameGrid games={[]} isLoading={true} variant="grid" />
    </div>
  );
}

export default function StorePage() {
  return (
    <Suspense fallback={<StorePageFallback />}>
      <StorePageContent />
    </Suspense>
  );
}