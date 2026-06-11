const Redis = require('ioredis');
const config = require('./index');

class CacheService {
  constructor() {
    this.redis = null;
    this.memoryCache = new Map();
    this.useRedis = false;
  }

  async connect() {
    try {
      this.redis = new Redis(config.redis.url, {
        maxRetriesPerRequest: 1,
        lazyConnect: true,
        connectTimeout: 3000,
      });
      await this.redis.connect();
      this.useRedis = true;
      console.log('Redis connected');
    } catch {
      this.useRedis = false;
      console.log('Redis unavailable, using in-memory cache');
    }
  }

  async get(key) {
    if (this.useRedis) {
      const value = await this.redis.get(key);
      return value ? JSON.parse(value) : null;
    }
    const entry = this.memoryCache.get(key);
    if (!entry) return null;
    if (Date.now() > entry.expiresAt) {
      this.memoryCache.delete(key);
      return null;
    }
    return entry.value;
  }

  async set(key, value, ttlSeconds = config.cache.ttlSeconds) {
    if (this.useRedis) {
      await this.redis.setex(key, ttlSeconds, JSON.stringify(value));
      return;
    }
    this.memoryCache.set(key, {
      value,
      expiresAt: Date.now() + ttlSeconds * 1000,
    });
  }

  async del(pattern) {
    if (this.useRedis) {
      const keys = await this.redis.keys(pattern);
      if (keys.length > 0) {
        await this.redis.del(...keys);
      }
      return;
    }
    const prefix = pattern.replace('*', '');
    for (const key of this.memoryCache.keys()) {
      if (key.startsWith(prefix)) {
        this.memoryCache.delete(key);
      }
    }
  }

  async disconnect() {
    if (this.redis) {
      await this.redis.quit();
    }
  }
}

const cache = new CacheService();

module.exports = cache;
