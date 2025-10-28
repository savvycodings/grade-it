// Simple in-memory cache (for production, use Redis)
const cache = new Map<string, { data: any; expires: number }>()

export function getCache<T>(key: string): T | null {
  const item = cache.get(key)
  if (!item || Date.now() > item.expires) {
    cache.delete(key)
    return null
  }
  return item.data
}

export function setCache<T>(key: string, data: T, ttlMs: number = 5 * 60 * 1000): void {
  cache.set(key, {
    data,
    expires: Date.now() + ttlMs
  })
}

export function clearCache(pattern?: string): void {
  if (pattern) {
    // Clear cache entries matching pattern
    const keys = Array.from(cache.keys())
    for (const key of keys) {
      if (key.includes(pattern)) {
        cache.delete(key)
      }
    }
  } else {
    // Clear all cache
    cache.clear()
  }
}

// Cache keys for different data types
export const CACHE_KEYS = {
  SETS: "sets:english",
  PRODUCT_VALUE: (products: string[], days: number) => `product-value:${products.sort().join(',')}:${days}`,
  SET_PRICING: (setId: string) => `set-pricing:${setId}`,
} as const
