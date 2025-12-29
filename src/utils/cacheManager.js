const cache = require('./cache');

/**
 * Cache Manager - Provides utilities for managing cache invalidation
 */
class CacheManager {
  /**
   * Invalidate a resource by ID
   * @param {string} resourceName - Name of the resource (e.g., 'post', 'user')
   * @param {string} id - Resource ID
   */
  static async invalidateById(resourceName, id) {
    const key = `${resourceName}:${id}`;
    await cache.del(key);
  }

  /**
   * Invalidate resource list cache
   * @param {string} resourceName - Name of the resource (e.g., 'post', 'user')
   */
  static async invalidateList(resourceName) {
    const key = `${resourceName}s:list`;
    await cache.del(key);
  }

  /**
   * Invalidate all caches for a resource (both list and by ID)
   * @param {string} resourceName - Name of the resource
   * @param {string} id - Resource ID (optional)
   */
  static async invalidateResource(resourceName, id = null) {
    const promises = [this.invalidateList(resourceName)];
    if (id) {
      promises.push(this.invalidateById(resourceName, id));
    }
    await Promise.all(promises);
  }

  /**
   * Get cache key for a resource by ID
   * @param {string} resourceName - Name of the resource
   * @param {string} id - Resource ID
   * @returns {string} Cache key
   */
  static getResourceKey(resourceName, id) {
    return `${resourceName}:${id}`;
  }

  /**
   * Get cache key for resource list
   * @param {string} resourceName - Name of the resource
   * @returns {string} Cache key
   */
  static getListKey(resourceName) {
    return `${resourceName}s:list`;
  }
}

module.exports = CacheManager;
