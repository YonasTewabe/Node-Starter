const { Blog } = require('../models');
const BaseService = require('./base.service');
const cache = require('../utils/cache');

// Create blog service instance using BaseService
const blogService = new BaseService(Blog, 'blog', {
  enableCache: true,
  listCacheTTL: cache.CACHE_TTL.BLOGS_LIST,
  detailCacheTTL: cache.CACHE_TTL.BLOG_DETAIL,
  useLean: true,
});

// Export methods with blog-specific names for backward compatibility
module.exports = {
  createBlog: (body) => blogService.create(body),
  getBlogs: () => blogService.findAll(),
  getBlogById: (id) => blogService.findById(id),
  updateBlog: (id, body) => blogService.updateById(id, body),
  deleteBlog: (id) => blogService.deleteById(id),
  // Expose service instance for advanced usage
  service: blogService,
};
