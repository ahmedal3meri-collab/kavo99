/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  images: {
    // Environment plates are served from the KAVO asset CDN.
    // Garment photography must be re-hosted here before launch (blocker B10).
    remotePatterns: [{ protocol: 'https', hostname: '**.cloudfront.net' }],
    formats: ['image/avif', 'image/webp'],
    deviceSizes: [390, 480, 640, 828, 1080, 1280, 1600, 1920]
  },
  async headers() {
    return [{
      source: '/:path*',
      headers: [
        { key: 'X-Content-Type-Options', value: 'nosniff' },
        { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' }
      ]
    }];
  }
};
export default nextConfig;
