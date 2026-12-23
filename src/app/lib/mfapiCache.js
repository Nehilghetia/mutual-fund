const cache = new Map();
const DEFAULT_TTL_MS = 15 * 60 * 1000; // 15 minutes

export async function fetchMFWithCache(url, ttlMs = DEFAULT_TTL_MS) {
  const now = Date.now();
  const entry = cache.get(url);

  if (entry && now - entry.timestamp < ttlMs) {
    return {
      data: entry.data,
      lastUpdated: new Date(entry.timestamp).toISOString(),
      cached: true,
      dataNote: 'Historical NAV data (not real-time)',
    };
  }

  const res = await fetch(url, { next: { revalidate: 900 } });
  if (!res.ok) {
    if (entry) {
      return {
        data: entry.data,
        lastUpdated: new Date(entry.timestamp).toISOString(),
        cached: true,
        stale: true,
        dataNote: 'Historical NAV data (stale cache fallback)',
      };
    }
    throw new Error(`MFAPI request failed: ${res.status}`);
  }

  const data = await res.json();
  cache.set(url, { data, timestamp: now });

  return {
    data,
    lastUpdated: new Date(now).toISOString(),
    cached: false,
    dataNote: 'Historical NAV data (not real-time)',
  };
}
