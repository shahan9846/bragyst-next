const buckets = globalThis.__bragystRateLimit || new Map();
globalThis.__bragystRateLimit = buckets;

/**
 * Simple in-memory sliding-window rate limiter per IP.
 * Suitable for single-instance Node hosting (Hostinger Cloud Startup).
 */
export function checkRateLimit(key, { limit = 10, windowMs = 60 * 1000 } = {}) {
  const now = Date.now();
  const entry = buckets.get(key);

  if (!entry || now > entry.resetAt) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return { allowed: true, remaining: limit - 1 };
  }

  if (entry.count >= limit) {
    return { allowed: false, remaining: 0, retryAfterMs: entry.resetAt - now };
  }

  entry.count += 1;
  return { allowed: true, remaining: limit - entry.count };
}

export function getClientIp(request) {
  const fwd = request.headers.get("x-forwarded-for");
  if (fwd) return fwd.split(",")[0].trim();
  return request.headers.get("x-real-ip") || "unknown";
}

