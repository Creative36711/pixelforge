'use client';

import { useEffect, useState } from 'react';
import { Gift } from 'lucide-react';
import { Game } from '@/types';
import { gamesAPI } from '@/lib/api';
import { GameGrid } from '@/components/games/GameGrid';

export default function FreeGamesPage() {
  const [games, setGames] = useState<Game[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadGames();
  }, []);

  const loadGames = async () => {
    try {
      const { data } = await gamesAPI.getAll({ freeOnly: true, limit: 50 });
      setGames(data.games);
    } catch (error) {
      console.error('Failed to load free games:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="page-container py-8">
      <div className="text-center mb-8">
        <Gift size={40} className="text-pf-positive mx-auto mb-3" />
        <h1 className="text-3xl font-bold">Бесплатные игры</h1>
        <p className="text-pf-text-muted mt-1">
          Начните играть прямо сейчас — бесплатно
        </p>
      </div>

      <GameGrid games={games} isLoading={isLoading} />
    </div>
  );
}