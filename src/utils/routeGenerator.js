const express = require('express');

/**
 * Route Generator - Generates standard REST CRUD routes
 * @param {Object} controller - Controller object with CRUD methods
 * @param {Object} validation - Validation schemas
 * @param {Object} options - Route options
 * @returns {express.Router} Express router
 */
const generateCRUDRoutes = (controller, validation = {}, options = {}) => {
  const router = express.Router();
  const {
    basePath = '',
    requireAuth = true,
    authMiddleware = null,
    validateMiddleware = null,
  } = options;

  const auth = authMiddleware || require('../middleware/auth');
  const validate = validateMiddleware || require('../middleware/validate');

  // GET /resource - Get all resources
  if (controller.getAll) {
    const route = basePath ? `${basePath}s` : '';
    router.get(route, requireAuth ? auth : [], controller.getAll);
  }

  // GET /resource/:id - Get one resource
  if (controller.getOne && validation.getOneSchema) {
    const route = basePath ? `${basePath}/:id` : ':id';
    router.get(
      route,
      requireAuth ? auth : [],
      validate(validation.getOneSchema),
      controller.getOne,
    );
  }

  // POST /resource - Create resource
  if (controller.create && validation.createSchema) {
    const route = basePath ? basePath : '';
    router.post(
      route,
      requireAuth ? auth : [],
      validate(validation.createSchema),
      controller.create,
    );
  }

  // PATCH /resource/:id - Update resource
  if (controller.update && validation.updateSchema) {
    const route = basePath ? `${basePath}/:id` : ':id';
    router.patch(
      route,
      requireAuth ? auth : [],
      validate(validation.updateSchema),
      controller.update,
    );
  }

  // DELETE /resource/:id - Delete resource
  if (controller.delete && validation.deleteSchema) {
    const route = basePath ? `${basePath}/:id` : ':id';
    router.delete(
      route,
      requireAuth ? auth : [],
      validate(validation.deleteSchema),
      controller.delete,
    );
  }

  return router;
};

module.exports = {
  generateCRUDRoutes,
};
