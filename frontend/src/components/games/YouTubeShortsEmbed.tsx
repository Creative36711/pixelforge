'use client';

import { useState } from 'react';
import { Play } from 'lucide-react';

interface YouTubeShortsEmbedProps {
  videoId: string;
  title?: string;
}

export function YouTubeShortsEmbed({
  videoId,
  title = 'YouTube Shorts',
}: YouTubeShortsEmbedProps) {
  const [isLoaded, setIsLoaded] = useState(false);

  const thumbnail = `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`;
  const embedUrl = `https://www.youtube.com/embed/${videoId}?autoplay=1&rel=0&modestbranding=1&playsinline=1`;

  return (
    <div className="relative rounded-2xl overflow-hidden border border-pf-border bg-pf-surface">
      {/* Фоновое размытие */}
      <div
        className="absolute inset-0 scale-110 blur-3xl opacity-30"
        style={{
          backgroundImage: `url(${thumbnail})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
      />

      <div className="relative p-4 md:p-6">
        <div className="mx-auto w-full max-w-[360px]">
          <div
            className="relative overflow-hidden rounded-[28px] bg-black shadow-2xl border border-white/10"
            style={{ aspectRatio: '9 / 16' }}
          >
            {isLoaded ? (
              <iframe
                src={embedUrl}
                title={title}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                className="absolute inset-0 w-full h-full"
              />
            ) : (
              <button
                type="button"
                onClick={() => setIsLoaded(true)}
                className="absolute inset-0 w-full h-full group"
              >
                <img
                  src={thumbnail}
                  alt={title}
                  className="absolute inset-0 w-full h-full object-cover"
                />

                <div className="absolute inset-0 bg-black/25 group-hover:bg-black/15 transition-colors" />

                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="w-16 h-16 rounded-full bg-red-600/90 group-hover:bg-red-500 text-white flex items-center justify-center shadow-xl transition-all group-hover:scale-110">
                    <Play size={26} className="ml-1" fill="currentColor" />
                  </div>
                </div>

                <div className="absolute top-3 left-3">
                  <span className="px-2 py-1 rounded-md bg-black/60 backdrop-blur text-white text-xs font-medium">
                    Shorts
                  </span>
                </div>

                <div className="absolute bottom-3 right-3">
                  <span className="px-2 py-1 rounded-md bg-black/60 backdrop-blur text-white text-xs">
                    YouTube
                  </span>
                </div>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}