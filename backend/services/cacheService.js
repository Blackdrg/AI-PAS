const redis = require('redis');
const logger = require('../middleware/logger');

class CacheService {
  constructor() {
    this.client = redis.createClient({
      host: process.env.REDIS_HOST || 'localhost',
      port: process.env.REDIS_PORT || 6379,
      password: process.env.REDIS_PASSWORD
    });
    
    this.client.on('error', (err) => logger.error('Redis error:', err));
    this.client.on('connect', () => logger.info('Redis connected'));
  }

  async get(key) {
    return new Promise((resolve, reject) => {
      this.client.get(key, (err, data) => {
        if (err) reject(err);
        resolve(data ? JSON.parse(data) : null);
      });
    });
  }

  async set(key, value, ttl = 3600) {
    return new Promise((resolve, reject) => {
      this.client.setex(key, ttl, JSON.stringify(value), (err) => {
        if (err) reject(err);
        resolve(true);
      });
    });
  }

  async del(key) {
    return new Promise((resolve, reject) => {
      this.client.del(key, (err) => {
        if (err) reject(err);
        resolve(true);
      });
    });
  }

  async invalidatePattern(pattern) {
    return new Promise((resolve, reject) => {
      this.client.keys(pattern, (err, keys) => {
        if (err) reject(err);
        if (keys.length > 0) {
          this.client.del(...keys, (err) => {
            if (err) reject(err);
            resolve(true);
          });
        } else {
          resolve(true);
        }
      });
    });
  }
}

module.exports = new CacheService();
