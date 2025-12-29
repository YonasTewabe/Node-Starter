const express = require('express');
const router = express.Router();
const { blogValidation } = require('../validations');
const validate = require('../middleware/validate');
const { blogController } = require('../controller');
const auth = require('../middleware/auth');

// Blog CRUD routes
router.get('/blogs', auth, blogController.getBlogs);
router.get(
  '/blog/:id',
  auth,
  validate(blogValidation.getBlogSchema),
  blogController.getBlog,
);
router.post(
  '/blog',
  auth,
  validate(blogValidation.createBlogSchema),
  blogController.createBlog,
);
router.patch(
  '/blog/:id',
  auth,
  validate(blogValidation.updateBlogSchema),
  blogController.updateBlog,
);
router.delete(
  '/blog/:id',
  auth,
  validate(blogValidation.getBlogSchema),
  blogController.deleteBlog,
);

module.exports = router;
