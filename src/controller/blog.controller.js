const catchAsync = require('../utils/catchAsync');
const { blogService } = require('../services');

const createBlog = catchAsync(async (req, res) => {
  await blogService.createBlog(req.body);
  res.status(201).send({ success: true, message: 'Blog created successfully' });
});

const getBlogs = catchAsync(async (req, res) => {
  const blogs = await blogService.getBlogs();
  res.status(200).json({
    success: true,
    count: blogs.length,
    data: blogs,
  });
});

const getBlog = catchAsync(async (req, res) => {
  const blog = await blogService.getBlogById(req.params.id);
  if (!blog) {
    return res.status(404).json({
      success: false,
      message: 'Blog not found',
    });
  }
  res.status(200).json({
    success: true,
    data: blog,
  });
});

const updateBlog = catchAsync(async (req, res) => {
  const blog = await blogService.updateBlog(req.params.id, req.body);
  if (!blog) {
    return res.status(404).json({
      success: false,
      message: 'Blog not found',
    });
  }
  res.status(200).json({
    success: true,
    message: 'Blog updated successfully',
    data: blog,
  });
});

const deleteBlog = catchAsync(async (req, res) => {
  const blog = await blogService.deleteBlog(req.params.id);
  if (!blog) {
    return res.status(404).json({
      success: false,
      message: 'Blog not found',
    });
  }
  res.status(200).json({
    success: true,
    message: 'Blog deleted successfully',
  });
});

module.exports = {
  createBlog,
  getBlogs,
  getBlog,
  updateBlog,
  deleteBlog,
};
