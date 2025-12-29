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

// Aliases for route generator compatibility
const getOneSchema = getBlogSchema;
const deleteSchema = getBlogSchema;

module.exports = {
  createBlogSchema,
  updateBlogSchema,
  getBlogSchema,
  // Route generator compatible names
  createSchema: createBlogSchema,
  updateSchema: updateBlogSchema,
  getOneSchema,
  deleteSchema,
};
