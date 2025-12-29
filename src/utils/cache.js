const Redis = require('ioredis');
const config = require('../config/config');
const logger = require('../config/logger');

// Create Redis client for caching (separate from BullMQ)
const redisClient = new Redis({
  host: config.redis.host,
  port: config.redis.port,
  password: config.redis.password,
  retryStrategy: (times) => {
    const delay = Math.min(times * 50, 2000);
    return delay;
  },
  maxRetriesPerRequest: 3,
});

redisClient.on('connect', () => {
  logger.info('Redis cache connected');
});

redisClient.on('error', (err) => {
  logger.error(`Redis cache error: ${err.message}`);
});

// Cache TTL constants (in seconds)
const CACHE_TTL = {
  LIST: 300, // 5 minutes - default for resource lists
  DETAIL: 600, // 10 minutes - default for resource details
  USER: 1800, // 30 minutes
};

/**
 * Get value from cache
 * @param {string} key - Cache key
 * @returns {Promise<any|null>} - Cached value or null
 */
const get = async (key) => {
  try {
    const value = await redisClient.get(key);
    if (value) {
      return JSON.parse(value);
    }
    return null;
  } catch (error) {
    logger.error(`Cache get error for key ${key}: ${error.message}`);
    return null;
  }
};

/**
 * Set value in cache
 * @param {string} key - Cache key
 * @param {any} value - Value to cache
 * @param {number} ttl - Time to live in seconds
 * @returns {Promise<boolean>} - Success status
 */
const set = async (key, value, ttl = null) => {
  try {
    const serialized = JSON.stringify(value);
    if (ttl) {
      await redisClient.setex(key, ttl, serialized);
    } else {
      await redisClient.set(key, serialized);
    }
    return true;
  } catch (error) {
    logger.error(`Cache set error for key ${key}: ${error.message}`);
    return false;
  }
};

/**
 * Delete a key from cache
 * @param {string} key - Cache key
 * @returns {Promise<boolean>} - Success status
 */
const del = async (key) => {
  try {
    await redisClient.del(key);
    return true;
  } catch (error) {
    logger.error(`Cache delete error for key ${key}: ${error.message}`);
    return false;
  }
};

/**
 * Delete multiple keys matching a pattern
 * @param {string} pattern - Pattern to match (e.g., 'files:*')
 * @returns {Promise<number>} - Number of keys deleted
 */
const delPattern = async (pattern) => {
  try {
    const keys = await redisClient.keys(pattern);
    if (keys.length > 0) {
      await redisClient.del(...keys);
      return keys.length;
    }
    return 0;
  } catch (error) {
    logger.error(`Cache delete pattern error for ${pattern}: ${error.message}`);
    return 0;
  }
};

/**
 * Check if a key exists in cache
 * @param {string} key - Cache key
 * @returns {Promise<boolean>} - Whether key exists
 */
const exists = async (key) => {
  try {
    const result = await redisClient.exists(key);
    return result === 1;
  } catch (error) {
    logger.error(`Cache exists error for key ${key}: ${error.message}`);
    return false;
  }
};

/**
 * Get or set cache with a function
 * @param {string} key - Cache key
 * @param {Function} fn - Function to execute if cache miss
 * @param {number} ttl - Time to live in seconds
 * @returns {Promise<any>} - Cached or computed value
 */
const getOrSet = async (key, fn, ttl = null) => {
  try {
    // Try to get from cache
    const cached = await get(key);
    if (cached !== null) {
      return cached;
    }

    // Cache miss - execute function
    const value = await fn();
    if (value !== null && value !== undefined) {
      await set(key, value, ttl);
    }
    return value;
  } catch (error) {
    logger.error(`Cache getOrSet error for key ${key}: ${error.message}`);
    // On error, try to execute function anyway
    return await fn();
  }
};

/**
 * Invalidate cache for a specific key or pattern
 * @param {string|string[]} keys - Key(s) or pattern(s) to invalidate
 * @returns {Promise<void>}
 */
const invalidate = async (keys) => {
  if (Array.isArray(keys)) {
    await Promise.all(keys.map((key) => delPattern(key)));
  } else {
    await delPattern(keys);
  }
};

module.exports = {
  get,
  set,
  del,
  delPattern,
  exists,
  getOrSet,
  invalidate,
  CACHE_TTL,
  redisClient,
};
