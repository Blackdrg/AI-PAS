const rateLimit = require('express-rate-limit');
const RedisStore = require('rate-limit-redis');
const redis = require('redis');

const redisClient = redis.createClient({
  host: process.env.REDIS_HOST || 'localhost',
  port: process.env.REDIS_PORT || 6379,
  password: process.env.REDIS_PASSWORD
});

const createRateLimiter = (windowMs, max, message) => {
  return rateLimit({
    store: new RedisStore({
      client: redisClient,
      prefix: 'rl:'
    }),
    windowMs,
    max,
    message,
    standardHeaders: true,
    legacyHeaders: false
  });
};

module.exports = {
  authLimiter: createRateLimiter(15 * 60 * 1000, 5, 'Too many login attempts'),
  apiLimiter: createRateLimiter(60 * 1000, 100, 'Too many requests'),
  strictLimiter: createRateLimiter(60 * 1000, 10, 'Rate limit exceeded')
};
