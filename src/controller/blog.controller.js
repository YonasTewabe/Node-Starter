const catchAsync = require('../utils/catchAsync');
const { blogService } = require('../services');

const createBlog = catchAsync(async (req, res) => {
  await blogService.createBlog(req.body);
  res.status(201).send({ success: true, message: 'Blog created successfully' });
});

const getBlogs = catchAsync(async (req, res) => {
  const blogs = await blogService.getBlogs(req.body);
  res.status(200).json(blogs);
});

module.exports = { createBlog, getBlogs };
