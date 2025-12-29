const catchAsync = require('../utils/catchAsync');
const ResponseFormatter = require('../utils/responseFormatter');

/**
 * Base CRUD Controller - Provides common CRUD controller methods
 */
class BaseController {
  constructor(service, resourceName) {
    this.service = service;
    this.resourceName = resourceName;
  }

  /**
   * Create a new resource
   */
  create = catchAsync(async (req, res) => {
    const resource = await this.service.create(req.body);
    ResponseFormatter.created(
      res,
      `${this.resourceName} created successfully`,
      resource,
    );
  });

  /**
   * Get all resources
   */
  getAll = catchAsync(async (req, res) => {
    const query = req.query.query ? JSON.parse(req.query.query) : {};
    const options = {
      sort: req.query.sort ? JSON.parse(req.query.sort) : null,
      limit: req.query.limit ? parseInt(req.query.limit) : null,
      skip: req.query.skip ? parseInt(req.query.skip) : null,
    };

    const resources = await this.service.findAll(query, options);
    ResponseFormatter.success(res, 200, null, resources);
  });

  /**
   * Get a resource by ID
   */
  getOne = catchAsync(async (req, res) => {
    const resource = await this.service.findById(req.params.id);
    if (!resource) {
      return ResponseFormatter.notFound(res, this.resourceName);
    }
    ResponseFormatter.success(res, 200, null, resource);
  });

  /**
   * Update a resource by ID
   */
  update = catchAsync(async (req, res) => {
    const resource = await this.service.updateById(req.params.id, req.body);
    if (!resource) {
      return ResponseFormatter.notFound(res, this.resourceName);
    }
    ResponseFormatter.success(
      res,
      200,
      `${this.resourceName} updated successfully`,
      resource,
    );
  });

  /**
   * Delete a resource by ID
   */
  delete = catchAsync(async (req, res) => {
    const resource = await this.service.deleteById(req.params.id);
    if (!resource) {
      return ResponseFormatter.notFound(res, this.resourceName);
    }
    ResponseFormatter.success(
      res,
      200,
      `${this.resourceName} deleted successfully`,
    );
  });
}

module.exports = BaseController;
