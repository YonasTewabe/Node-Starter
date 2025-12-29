const { Blog } = require('../models');
const cache = require('../utils/cache');

const createBlog = async (body) => {
  const blog = await Blog.create(body);

  // Invalidate blogs list cache
  await cache.del('blogs:list');

  return blog;
};

const getBlogs = async () => {
  const cacheKey = 'blogs:list';
  return cache.getOrSet(
    cacheKey,
    async () => {
      const blogs = await Blog.find({});
      return blogs;
    },
    cache.CACHE_TTL.BLOGS_LIST,
  );
};

const getBlogById = async (id) => {
  const cacheKey = `blog:${id}`;
  return cache.getOrSet(
    cacheKey,
    async () => {
      const blog = await Blog.findById(id);
      return blog;
    },
    cache.CACHE_TTL.BLOG_DETAIL,
  );
};

const updateBlog = async (id, body) => {
  const blog = await Blog.findByIdAndUpdate(id, body, {
    new: true,
    runValidators: true,
  });

  // Invalidate cache for this blog and blogs list
  await cache.del(`blog:${id}`);
  await cache.del('blogs:list');

  return blog;
};

const deleteBlog = async (id) => {
  const blog = await Blog.findByIdAndDelete(id);

  // Invalidate cache for this blog and blogs list
  await cache.del(`blog:${id}`);
  await cache.del('blogs:list');

  return blog;
};

module.exports = {
  createBlog,
  getBlogs,
  getBlogById,
  updateBlog,
  deleteBlog,
};
