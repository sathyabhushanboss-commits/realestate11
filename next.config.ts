import type { NextConfig } from 'next'

const DAY = 60 * 60 * 24

const nextConfig: NextConfig = {
  poweredByHeader: false,
  images: {
    formats: ['image/avif', 'image/webp'],
    minimumCacheTTL: 31 * DAY,
  },
  async headers() {
    const cache = [{ key: 'Cache-Control', value: `public, max-age=${7 * DAY}, stale-while-revalidate=${30 * DAY}` }]
    return [
      { source: '/services/:file*', headers: cache },
      // Media files only; /properties/<id> pages must not be cached like this
      { source: '/properties/:file(.+\\.(?:jpe?g|png|webp|mp4))', headers: cache },
      { source: '/logo.jpeg', headers: cache },
    ]
  },
}

export default nextConfig
