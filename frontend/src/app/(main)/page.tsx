'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Zap,
  Gamepad2,
  Trophy,
  Crown,
  ArrowRight,
  Sparkles,
} from 'lucide-react';
import { Game } from '@/types';
import { gamesAPI } from '@/lib/api';
import { FeaturedBanner } from '@/components/games/FeaturedBanner';
import { GameGrid } from '@/components/games/GameGrid';
import { Button } from '@/components/ui/Button';

export default function HomePage() {
  const [featuredGame, setFeaturedGame] = useState<Game | null>(null);
  const [newGames, setNewGames] = useState<Game[]>([]);
  const [freeGames, setFreeGames] = useState<Game[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [newRes, freeRes] = await Promise.all([
        gamesAPI.getAll({ sortBy: 'newest', limit: 8 }),
        gamesAPI.getAll({ freeOnly: true, limit: 4 }),
      ]);

      const allGames = newRes.data.games;
      setNewGames(allGames);
      setFreeGames(freeRes.data.games);

      if (allGames.length > 0) {
        setFeaturedGame(allGames[0]);
      }
    } catch (error) {
      console.error('Failed to load games:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div>
      {/* Hero Section */}
      <section className="relative py-16 overflow-hidden">
        <div className="absolute inset-0">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-pf-accent/5 rounded-full blur-3xl" />
        </div>

        <div className="page-container relative">
          <div className="text-center mb-12">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-pf-accent/10 border border-pf-accent/20 mb-6">
              <Sparkles size={14} className="text-pf-accent-light" />
              <span className="text-sm text-pf-accent-light font-medium">
                Уникальные игры на каждый день
              </span>
            </div>

            <h1 className="text-4xl md:text-6xl font-black mb-4">
              Играй. Зарабатывай.{' '}
              <span className="gradient-text">Открывай.</span>
            </h1>

            <p className="text-lg text-pf-text-secondary max-w-2xl mx-auto mb-8">
              Pixelforge — платформа с уникальными играми. Проходи игры,
              получай Sparks, повышай ранг и открывай новые миры.
            </p>

            <div className="flex items-center gap-4 justify-center">
              <Link href="/store">
                <Button size="lg" className="gap-2">
                  <Gamepad2 size={20} />
                  Открыть магазин
                </Button>
              </Link>
              <Link href="/free-games">
                <Button variant="secondary" size="lg" className="gap-2">
                  Бесплатные игры
                  <ArrowRight size={18} />
                </Button>
              </Link>
            </div>
          </div>

          {/* Фичи */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-16">
            <div className="steam-card p-6 text-center">
              <div className="w-12 h-12 rounded-xl bg-pf-accent/20 flex items-center justify-center mx-auto mb-3">
                <Zap size={24} className="text-pf-spark" />
              </div>
              <h3 className="font-bold mb-1">Зарабатывай Sparks</h3>
              <p className="text-sm text-pf-text-muted">
                Проходи игры и получай валюту за достижения
              </p>
            </div>

            <div className="steam-card p-6 text-center">
              <div className="w-12 h-12 rounded-xl bg-pf-accent/20 flex items-center justify-center mx-auto mb-3">
                <Trophy size={24} className="text-amber-400" />
              </div>
              <h3 className="font-bold mb-1">Повышай ранг</h3>
              <p className="text-sm text-pf-text-muted">
                От Новичка до Легенды — 20 уникальных рангов
              </p>
            </div>

            <div className="steam-card p-6 text-center">
              <div className="w-12 h-12 rounded-xl bg-pf-accent/20 flex items-center justify-center mx-auto mb-3">
                <Crown size={24} className="text-purple-400" />
              </div>
              <h3 className="font-bold mb-1">Premium доступ</h3>
              <p className="text-sm text-pf-text-muted">
                Подписка открывает доступ ко всем играм
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Game */}
      {featuredGame && (
        <section className="page-container mb-12">
          <FeaturedBanner game={featuredGame} />
        </section>
      )}

      {/* Бесплатные игры */}
      {freeGames.length > 0 && (
        <section className="page-container mb-12">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold">🎮 Бесплатные игры</h2>
            <Link
              href="/free-games"
              className="text-sm text-pf-accent-light hover:text-pf-accent transition-colors flex items-center gap-1"
            >
              Все бесплатные
              <ArrowRight size={14} />
            </Link>
          </div>
          <GameGrid games={freeGames} isLoading={isLoading} />
        </section>
      )}

      {/* Новинки */}
      <section className="page-container mb-12">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold">🆕 Новинки</h2>
          <Link
            href="/store?sortBy=newest"
            className="text-sm text-pf-accent-light hover:text-pf-accent transition-colors flex items-center gap-1"
          >
            Смотреть все
            <ArrowRight size={14} />
          </Link>
        </div>
        <GameGrid games={newGames} isLoading={isLoading} />
      </section>
    </div>
  );
}