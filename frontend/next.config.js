/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    domains: [
      'localhost',
      'pixforge.ru',
      'discord-proxy.example.com', // ✅ Cloudflare Worker (аватарки Discord)
    ],
    unoptimized: true,
  },
  async rewrites() {
    const gamesUrl = process.env.NEXT_PUBLIC_GAMES_URL || 'http://localhost:3001';

    return [
      {
        source: '/games/:slug/:path*',
        destination: `${gamesUrl}/:slug/:path*`,
      },
    ];
  },
};

module.exports = nextConfig;