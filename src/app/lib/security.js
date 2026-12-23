const rateLimitMap = new Map();

export function checkRateLimit(identifier, limit = 60, windowMs = 60 * 1000) {
  const now = Date.now();
  const entry = rateLimitMap.get(identifier) || { count: 0, start: now };

  if (now - entry.start > windowMs) {
    rateLimitMap.set(identifier, { count: 1, start: now });
    return { allowed: true, remaining: limit - 1 };
  }

  if (entry.count >= limit) {
    return { allowed: false, remaining: 0 };
  }

  entry.count += 1;
  rateLimitMap.set(identifier, entry);
  return { allowed: true, remaining: limit - entry.count };
}

export function sanitizeString(val, maxLen = 500) {
  if (typeof val !== 'string') return '';
  return val.trim().slice(0, maxLen);
}
