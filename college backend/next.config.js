// next.config.js
/** @type {import('next').NextConfig} */
const nextConfig = {
  // Backend runs on port 4000
  // Start with: next dev -p 4000

  // ── CORS headers ────────────────────────────────────────────────────────────
  // Allows the frontend on localhost:3000 to call this API in development.
  // In production replace localhost:3000 with your real frontend domain.
  async headers() {
    const allowedOrigins =
      process.env.NODE_ENV === 'production'
        ? [process.env.FRONTEND_URL ?? ''].filter(Boolean)
        : ['http://localhost:3000', 'http://127.0.0.1:3000'];

    return [
      {
        source: '/api/:path*',
        headers: [
          {
            key: 'Access-Control-Allow-Origin',
            value: allowedOrigins.join(','),
          },
          {
            key: 'Access-Control-Allow-Methods',
            value: 'GET, POST, PUT, PATCH, DELETE, OPTIONS',
          },
          {
            key: 'Access-Control-Allow-Headers',
            value: 'Content-Type, Authorization, X-Requested-With',
          },
          {
            key: 'Access-Control-Allow-Credentials',
            value: 'true',
          },
        ],
      },
    ];
  },
};

module.exports = nextConfig;