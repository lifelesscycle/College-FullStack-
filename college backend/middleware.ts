// middleware.ts
// Handles CORS OPTIONS preflight requests for all /api/* routes.
// Next.js headers() in next.config.js adds the headers to real requests;
// this middleware handles the OPTIONS preflight that browsers send first.

import { NextRequest, NextResponse } from 'next/server';

const ALLOWED_ORIGINS =
  process.env.NODE_ENV === 'production'
    ? [process.env.FRONTEND_URL ?? ''].filter(Boolean)
    : ['http://localhost:3000', 'http://127.0.0.1:3000'];

export function middleware(req: NextRequest) {
  const origin = req.headers.get('origin') ?? '';
  const isAllowed = ALLOWED_ORIGINS.includes(origin);

  // Handle preflight
  if (req.method === 'OPTIONS') {
    return new NextResponse(null, {
      status: 204,
      headers: {
        'Access-Control-Allow-Origin':      isAllowed ? origin : '',
        'Access-Control-Allow-Methods':     'GET, POST, PUT, PATCH, DELETE, OPTIONS',
        'Access-Control-Allow-Headers':     'Content-Type, Authorization, X-Requested-With',
        'Access-Control-Allow-Credentials': 'true',
        'Access-Control-Max-Age':           '86400',
      },
    });
  }

  // Pass through — response headers are added by next.config.js
  const res = NextResponse.next();
  if (isAllowed) {
    res.headers.set('Access-Control-Allow-Origin', origin);
    res.headers.set('Access-Control-Allow-Credentials', 'true');
  }
  return res;
}

export const config = {
  matcher: '/api/:path*',
};