import { NextRequest, NextResponse } from 'next/server';

interface RateLimitStore {
  [key: string]: { count: number; resetTime: number };
}

const rateLimitStore: RateLimitStore = {};

export function rateLimitMiddleware(request: NextRequest) {
  const agentLimit = parseInt(process.env.RATE_LIMIT_AGENT || '50');
  const adminLimit = parseInt(process.env.RATE_LIMIT_ADMIN || '0');
  const windowMs = parseInt(process.env.RATE_LIMIT_WINDOW_MS || '60000');

  const user = (request as any).user;
  const ip = request.ip || 'unknown';

  // Admins have no rate limit if set to 0
  if (user?.role === 'admin' && adminLimit === 0) {
    return null;
  }

  const key = user ? `user_${user.userId}` : `ip_${ip}`;
  const limit = user?.role === 'admin' ? adminLimit : agentLimit;

  const now = Date.now();
  const record = rateLimitStore[key];

  if (!record || now > record.resetTime) {
    rateLimitStore[key] = { count: 1, resetTime: now + windowMs };
    return null;
  }

  record.count++;

  if (record.count > limit) {
    const resetTime = new Date(record.resetTime).toISOString();
    return NextResponse.json(
      {
        message: 'Too many requests. Please try again later.',
        retryAfter: Math.ceil((record.resetTime - now) / 1000),
      },
      { status: 429 }
    );
  }

  return null;
}

// Cleanup old records periodically
setInterval(() => {
  const now = Date.now();
  for (const key in rateLimitStore) {
    if (now > rateLimitStore[key].resetTime) {
      delete rateLimitStore[key];
    }
  }
}, 60000); // Cleanup every minute
