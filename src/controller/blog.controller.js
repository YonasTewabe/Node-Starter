const BaseController = require('./base.controller');
const { blogService } = require('../services');

// Create blog controller instance using BaseController
const blogController = new BaseController(blogService.service, 'Blog');

// Export methods with blog-specific names for backward compatibility
module.exports = {
  createBlog: blogController.create,
  getBlogs: blogController.getAll,
  getBlog: blogController.getOne,
  updateBlog: blogController.update,
  deleteBlog: blogController.delete,
  controller: blogController,
};
