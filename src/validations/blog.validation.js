const joi = require('joi');

const createBlogSchema = {
  body: joi.object().keys({
    title: joi.string().required(),
    description: joi.string().required(),
    coverImage: joi.string().required(),
  }),
};

const updateBlogSchema = {
  body: joi.object().keys({
    title: joi.string().optional(),
    description: joi.string().optional(),
    coverImage: joi.string().optional(),
  }),
};

const getBlogSchema = {
  params: joi.object().keys({
    id: joi.string().required(),
  }),
};

module.exports = {
  createBlogSchema,
  updateBlogSchema,
  getBlogSchema,
};
