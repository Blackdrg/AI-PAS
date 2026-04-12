const Redis = require('ioredis');

// Create Redis client with connection pooling
const createRedisClient = () => {
  const redisConfig = {
    host: process.env.REDIS_HOST || 'localhost',
    port: process.env.REDIS_PORT || 6379,
    password: process.env.REDIS_PASSWORD || undefined,
    db: process.env.REDIS_DB || 0,
    retryStrategy: (times) => {
      const delay = Math.min(times * 50, 2000);
      return delay;
    },
    maxRetriesPerRequest: 3,
    enableReadyCheck: true,
    lazyConnect: true,
  };

  const client = new Redis(redisConfig);

  client.on('connect', () => {
    console.log('Redis client connected');
  });

  client.on('error', (err) => {
    console.error('Redis client error:', err.message);
  });

  client.on('ready', () => {
    console.log('Redis client ready');
  });

  return client;
};

// Create Redis cluster for high availability
const createRedisCluster = () => {
  const clusterConfig = {
    nodes: [
      { host: process.env.REDIS_HOST || 'localhost', port: process.env.REDIS_PORT || 6379 },
    ],
    retryDelayOnFailover: 100,
    maxRetriesPerRequest: 3,
  };

  return new Redis.Cluster(clusterConfig.nodes, clusterConfig);
};

// Redis client instance
let redisClient = null;

// Get or create Redis client
const getRedisClient = () => {
  if (!redisClient) {
    redisClient = createRedisClient();
  }
  return redisClient;
};

// Close Redis connection
const closeRedisConnection = async () => {
  if (redisClient) {
    await redisClient.quit();
    redisClient = null;
    console.log('Redis connection closed');
  }
};

// Cache utilities
const cacheUtils = {
  // Set cache with expiration
  async set(key, value, ttlSeconds = 3600) {
    const client = getRedisClient();
    const serialized = JSON.stringify(value);
    await client.setex(key, ttlSeconds, serialized);
  },

  // Get cache
  async get(key) {
    const client = getRedisClient();
    const value = await client.get(key);
    if (value) {
      try {
        return JSON.parse(value);
      } catch {
        return value;
      }
    }
    return null;
  },

  // Delete cache
  async del(key) {
    const client = getRedisClient();
    return await client.del(key);
  },

  // Delete cache by pattern
  async delByPattern(pattern) {
    const client = getRedisClient();
    const keys = await client.keys(pattern);
    if (keys.length > 0) {
      return await client.del(...keys);
    }
    return 0;
  },

  // Check if key exists
  async exists(key) {
    const client = getRedisClient();
    return await client.exists(key);
  },

  // Set cache with NX (only if not exists)
  async setNX(key, value, ttlSeconds = 3600) {
    const client = getRedisClient();
    const serialized = JSON.stringify(value);
    return await client.set(key, serialized, 'EX', ttlSeconds, 'NX');
  },

  // Increment counter
  async incr(key) {
    const client = getRedisClient();
    return await client.incr(key);
  },

  // Get TTL
  async ttl(key) {
    const client = getRedisClient();
    return await client.ttl(key);
  },
};

// Session management
const sessionUtils = {
  // Create session
  async createSession(sessionId, userData, ttlSeconds = 86400) {
    const key = `session:${sessionId}`;
    await cacheUtils.set(key, userData, ttlSeconds);
  },

  // Get session
  async getSession(sessionId) {
    const key = `session:${sessionId}`;
    return await cacheUtils.get(key);
  },

  // Delete session
  async deleteSession(sessionId) {
    const key = `session:${sessionId}`;
    return await cacheUtils.del(key);
  },

  // Refresh session TTL
  async refreshSession(sessionId, ttlSeconds = 86400) {
    const client = getRedisClient();
    const key = `session:${sessionId}`;
    return await client.expire(key, ttlSeconds);
  },
};

// Rate limiting with Redis
const rateLimitUtils = {
  // Increment request count
  async increment(key, windowSeconds = 60) {
    const client = getRedisClient();
    const current = await client.incr(key);
    if (current === 1) {
      await client.expire(key, windowSeconds);
    }
    return current;
  },

  // Check rate limit
  async checkLimit(key, maxRequests = 100, windowSeconds = 60) {
    const current = await this.increment(key, windowSeconds);
    return {
      allowed: current <= maxRequests,
      remaining: Math.max(0, maxRequests - current),
      resetIn: windowSeconds,
    };
  },
};

module.exports = {
  createRedisClient,
  createRedisCluster,
  getRedisClient,
  closeRedisConnection,
  cacheUtils,
  sessionUtils,
  rateLimitUtils,
};
