'use client';

import { Genre, GENRE_LABELS } from '@/types';
import { Tag } from '@/components/ui/Tag';
import { SlidersHorizontal, Grid3X3, List } from 'lucide-react';

interface GameFiltersProps {
  selectedGenre: Genre | null;
  selectedTag: string | null;
  sortBy: string;
  viewMode: 'grid' | 'list';
  availableTags: string[];
  onGenreChange: (genre: Genre | null) => void;
  onTagChange: (tag: string | null) => void;
  onSortChange: (sort: string) => void;
  onViewModeChange: (mode: 'grid' | 'list') => void;
}

const SORT_OPTIONS = [
  { value: 'newest', label: 'Новинки' },
  { value: 'updated', label: 'Недавно обновлённые' },
  { value: 'popular', label: 'Популярные' },
  { value: 'rating', label: 'По оценке' },
  { value: 'price', label: 'По цене' },
];

export function GameFilters({
  selectedGenre,
  selectedTag,
  sortBy,
  viewMode,
  availableTags,
  onGenreChange,
  onTagChange,
  onSortChange,
  onViewModeChange,
}: GameFiltersProps) {
  const genres = Object.entries(GENRE_LABELS) as [Genre, string][];

  return (
    <div className="space-y-4">
      {/* Верхняя панель: сортировка + вид */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <SlidersHorizontal size={16} className="text-pf-text-muted" />
          <select
            value={sortBy}
            onChange={(e) => onSortChange(e.target.value)}
            className="bg-pf-surface border border-pf-border rounded-md px-3 py-1.5 text-sm text-pf-text focus:outline-none focus:border-pf-accent"
          >
            {SORT_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-1 bg-pf-surface border border-pf-border rounded-md p-0.5">
          <button
            onClick={() => onViewModeChange('grid')}
            className={`p-1.5 rounded ${
              viewMode === 'grid'
                ? 'bg-pf-accent text-white'
                : 'text-pf-text-muted hover:text-pf-text'
            } transition-colors`}
          >
            <Grid3X3 size={16} />
          </button>
          <button
            onClick={() => onViewModeChange('list')}
            className={`p-1.5 rounded ${
              viewMode === 'list'
                ? 'bg-pf-accent text-white'
                : 'text-pf-text-muted hover:text-pf-text'
            } transition-colors`}
          >
            <List size={16} />
          </button>
        </div>
      </div>

      {/* Жанры */}
      <div>
        <p className="text-xs font-medium text-pf-text-muted uppercase tracking-wider mb-2">
          Жанры
        </p>
        <div className="flex flex-wrap gap-2">
          <Tag
            active={selectedGenre === null}
            onClick={() => onGenreChange(null)}
          >
            Все
          </Tag>
          {genres.map(([value, label]) => (
            <Tag
              key={value}
              active={selectedGenre === value}
              onClick={() =>
                onGenreChange(selectedGenre === value ? null : value)
              }
            >
              {label}
            </Tag>
          ))}
        </div>
      </div>

      {/* Теги */}
      {availableTags.length > 0 && (
        <div>
          <p className="text-xs font-medium text-pf-text-muted uppercase tracking-wider mb-2">
            Теги
          </p>
          <div className="flex flex-wrap gap-2">
            <Tag
              active={selectedTag === null}
              onClick={() => onTagChange(null)}
            >
              Все
            </Tag>
            {availableTags.map((tag) => (
              <Tag
                key={tag}
                active={selectedTag === tag}
                onClick={() =>
                  onTagChange(selectedTag === tag ? null : tag)
                }
              >
                {tag}
              </Tag>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}