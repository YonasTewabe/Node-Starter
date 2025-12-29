const cache = require('../utils/cache');
const CacheManager = require('../utils/cacheManager');

/**
 * Base CRUD Service - Provides common CRUD operations with caching support
 */
class BaseService {
  constructor(Model, resourceName, options = {}) {
    this.Model = Model;
    this.resourceName = resourceName;
    this.options = {
      enableCache: options.enableCache !== false, // Default to true
      listCacheTTL: options.listCacheTTL || cache.CACHE_TTL.BLOGS_LIST,
      detailCacheTTL: options.detailCacheTTL || cache.CACHE_TTL.BLOG_DETAIL,
      useLean: options.useLean !== false, // Default to true for performance
    };
  }

  /**
   * Create a new resource
   * @param {Object} body - Resource data
   * @returns {Promise<Object>} Created resource
   */
  async create(body) {
    const resource = await this.Model.create(body);

    // Invalidate list cache
    if (this.options.enableCache) {
      await CacheManager.invalidateList(this.resourceName);
    }

    return resource;
  }

  /**
   * Get all resources
   * @param {Object} query - MongoDB query (optional)
   * @param {Object} options - Query options (sort, limit, etc.)
   * @returns {Promise<Array>} Array of resources
   */
  async findAll(query = {}, options = {}) {
    if (!this.options.enableCache) {
      const dbQuery = this.Model.find(query);
      if (options.sort) dbQuery.sort(options.sort);
      if (options.limit) dbQuery.limit(options.limit);
      if (options.skip) dbQuery.skip(options.skip);
      if (this.options.useLean) dbQuery.lean();
      return dbQuery;
    }

    const cacheKey = CacheManager.getListKey(this.resourceName);
    return cache.getOrSet(
      cacheKey,
      async () => {
        const dbQuery = this.Model.find(query);
        if (options.sort) dbQuery.sort(options.sort);
        if (options.limit) dbQuery.limit(options.limit);
        if (options.skip) dbQuery.skip(options.skip);
        if (this.options.useLean) dbQuery.lean();
        return dbQuery;
      },
      this.options.listCacheTTL,
    );
  }

  /**
   * Get a resource by ID
   * @param {string} id - Resource ID
   * @returns {Promise<Object|null>} Resource or null
   */
  async findById(id) {
    if (!this.options.enableCache) {
      const query = this.Model.findById(id);
      if (this.options.useLean) query.lean();
      return query;
    }

    const cacheKey = CacheManager.getResourceKey(this.resourceName, id);
    return cache.getOrSet(
      cacheKey,
      async () => {
        const query = this.Model.findById(id);
        if (this.options.useLean) query.lean();
        return query;
      },
      this.options.detailCacheTTL,
    );
  }

  /**
   * Update a resource by ID
   * @param {string} id - Resource ID
   * @param {Object} body - Update data
   * @param {Object} options - Update options
   * @returns {Promise<Object|null>} Updated resource or null
   */
  async updateById(id, body, options = {}) {
    const updateOptions = {
      new: true,
      runValidators: true,
      ...options,
    };

    const resource = await this.Model.findByIdAndUpdate(
      id,
      body,
      updateOptions,
    );

    // Invalidate cache
    if (this.options.enableCache && resource) {
      await CacheManager.invalidateResource(this.resourceName, id);
    }

    return resource;
  }

  /**
   * Delete a resource by ID
   * @param {string} id - Resource ID
   * @returns {Promise<Object|null>} Deleted resource or null
   */
  async deleteById(id) {
    const resource = await this.Model.findByIdAndDelete(id);

    // Invalidate cache
    if (this.options.enableCache && resource) {
      await CacheManager.invalidateResource(this.resourceName, id);
    }

    return resource;
  }

  /**
   * Find one resource by query
   * @param {Object} query - MongoDB query
   * @param {Object} options - Query options
   * @returns {Promise<Object|null>} Resource or null
   */
  async findOne(query, options = {}) {
    const dbQuery = this.Model.findOne(query);
    if (options.select) dbQuery.select(options.select);
    if (this.options.useLean) dbQuery.lean();
    return dbQuery;
  }

  /**
   * Count resources
   * @param {Object} query - MongoDB query
   * @returns {Promise<number>} Count of resources
   */
  async count(query = {}) {
    return this.Model.countDocuments(query);
  }
}

module.exports = BaseService;
