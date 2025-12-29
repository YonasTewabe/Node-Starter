/**
 * Response Formatter - Provides standardized API response formats
 */
class ResponseFormatter {
  /**
   * Success response
   * @param {Object} res - Express response object
   * @param {number} statusCode - HTTP status code
   * @param {string} message - Success message
   * @param {any} data - Response data
   */
  static success(res, statusCode = 200, message = null, data = null) {
    const response = {
      success: true,
    };

    if (message) {
      response.message = message;
    }

    if (data !== null) {
      if (Array.isArray(data)) {
        response.count = data.length;
        response.data = data;
      } else {
        response.data = data;
      }
    }

    return res.status(statusCode).json(response);
  }

  /**
   * Error response
   * @param {Object} res - Express response object
   * @param {number} statusCode - HTTP status code
   * @param {string} message - Error message
   * @param {any} errors - Additional error details (optional)
   */
  static error(res, statusCode, message, errors = null) {
    const response = {
      success: false,
      message,
    };

    if (errors) {
      response.errors = errors;
    }

    return res.status(statusCode).json(response);
  }

  /**
   * Paginated response
   * @param {Object} res - Express response object
   * @param {Array} data - Array of items
   * @param {number} page - Current page
   * @param {number} limit - Items per page
   * @param {number} total - Total items
   */
  static paginated(res, data, page, limit, total) {
    return res.status(200).json({
      success: true,
      data,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    });
  }

  /**
   * Created response (201)
   * @param {Object} res - Express response object
   * @param {string} message - Success message
   * @param {any} data - Created resource data
   */
  static created(res, message, data = null) {
    return this.success(res, 201, message, data);
  }

  /**
   * Not found response (404)
   * @param {Object} res - Express response object
   * @param {string} resourceName - Name of the resource
   */
  static notFound(res, resourceName = 'Resource') {
    return this.error(res, 404, `${resourceName} not found`);
  }
}

module.exports = ResponseFormatter;
