'use client';

import { useState } from 'react';
import { Play } from 'lucide-react';

interface YouTubeEmbedProps {
  videoId: string;
  title?: string;
}

export function YouTubeEmbed({ videoId, title = 'Видео' }: YouTubeEmbedProps) {
  const [isLoaded, setIsLoaded] = useState(false);

  const thumbnailUrl = `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`;
  const embedUrl = `https://www.youtube.com/embed/${videoId}?autoplay=1&rel=0&modestbranding=1`;

  if (isLoaded) {
    return (
      <div className="relative w-full rounded-xl overflow-hidden bg-black" style={{ aspectRatio: '16/9' }}>
        <iframe
          src={embedUrl}
          title={title}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          className="absolute inset-0 w-full h-full"
        />
      </div>
    );
  }

  return (
    <div
      className="relative w-full rounded-xl overflow-hidden cursor-pointer group bg-black"
      style={{ aspectRatio: '16/9' }}
      onClick={() => setIsLoaded(true)}
    >
      {/* Превью */}
      <img
        src={thumbnailUrl}
        alt={title}
        className="w-full h-full object-cover opacity-80 group-hover:opacity-90 transition-opacity"
        onError={(e) => {
          // Fallback на стандартное превью
          (e.target as HTMLImageElement).src =
            `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`;
        }}
      />

      {/* Затемнение */}
      <div className="absolute inset-0 bg-black/30 group-hover:bg-black/20 transition-colors" />

      {/* Кнопка play */}
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="w-16 h-16 rounded-full bg-red-600 flex items-center justify-center shadow-2xl
                        group-hover:scale-110 transition-transform duration-200 group-hover:bg-red-500">
          <Play size={28} className="text-white ml-1" fill="white" />
        </div>
      </div>

      {/* YouTube логотип */}
      <div className="absolute bottom-3 right-3">
        <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-black/70 backdrop-blur-sm">
          <svg width="14" height="10" viewBox="0 0 14 10" fill="none">
            <path d="M13.7 1.56a1.75 1.75 0 0 0-1.23-1.24C11.43 0 7 0 7 0S2.57 0 1.53.32A1.75 1.75 0 0 0 .3 1.56 18.4 18.4 0 0 0 0 5c-.01 1.16.1 2.31.3 3.44A1.75 1.75 0 0 0 1.53 9.68C2.57 10 7 10 7 10s4.43 0 5.47-.32a1.75 1.75 0 0 0 1.23-1.24A18.4 18.4 0 0 0 14 5c.01-1.16-.1-2.31-.3-3.44z" fill="#FF0000"/>
            <path d="M5.6 7.14L9.24 5 5.6 2.86v4.28z" fill="white"/>
          </svg>
          <span className="text-white text-xs font-medium">YouTube</span>
        </div>
      </div>

      {/* Подсказка */}
      <div className="absolute bottom-3 left-3 opacity-0 group-hover:opacity-100 transition-opacity">
        <span className="text-xs text-white/80 bg-black/50 px-2 py-0.5 rounded">
          Нажмите для просмотра
        </span>
      </div>
    </div>
  );
}