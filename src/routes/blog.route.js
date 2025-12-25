const express = require('express');
const router = express.Router();
const { blogValidation } = require('../validations');
const validate = require('../middleware/validate');
const { blogController } = require('../controller');
const auth = require('../middleware/auth');

router.get('/blogs', auth, blogController.getBlogs);
router.post(
  '/blog',
  auth,
  validate(blogValidation.createBlogSchema),
  blogController.createBlog,
);

module.exports = router;
