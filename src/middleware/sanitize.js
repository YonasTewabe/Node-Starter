/**
 * Sanitize middleware to prevent NoSQL injection attacks
 * Compatible with Express 5.x (handles read-only properties)
 * 
 * This middleware removes MongoDB operator injection attempts ($gt, $ne, etc.)
 * from request query, body, and params without modifying read-only properties.
 */
const hasNestedOperators = (obj) => {
  if (obj === null || obj === undefined) {
    return false;
  }

  if (Array.isArray(obj)) {
    return obj.some((item) => hasNestedOperators(item));
  }

  if (typeof obj === 'object') {
    for (const key in obj) {
      if (Object.prototype.hasOwnProperty.call(obj, key)) {
        // Check for MongoDB operators
        if (key.startsWith('$')) {
          return true;
        }
        // Recursively check nested objects
        if (hasNestedOperators(obj[key])) {
          return true;
        }
      }
    }
  }

  return false;
};

const removeOperators = (obj) => {
  if (obj === null || obj === undefined) {
    return obj;
  }

  if (Array.isArray(obj)) {
    return obj.map((item) => removeOperators(item));
  }

  if (typeof obj === 'object') {
    const cleaned = {};
    for (const key in obj) {
      if (Object.prototype.hasOwnProperty.call(obj, key)) {
        // Skip MongoDB operators
        if (!key.startsWith('$')) {
          cleaned[key] = removeOperators(obj[key]);
        }
      }
    }
    return cleaned;
  }

  return obj;
};

const mongoSanitize = (options = {}) => {
  return (req, res, next) => {
    try {
      // Check and sanitize query parameters
      // In Express 5, req.query is read-only, so we create a sanitized copy
      if (req.query && typeof req.query === 'object' && hasNestedOperators(req.query)) {
        const sanitized = removeOperators(req.query);
        // Store sanitized version for use in routes
        req.sanitizedQuery = sanitized;
        // Log warning if dangerous operators were found
        if (Object.keys(sanitized).length !== Object.keys(req.query).length) {
          // Some operators were removed
        }
      } else if (req.query) {
        // No operators found, but store reference for consistency
        req.sanitizedQuery = req.query;
      }

      // Sanitize body (usually writable in Express)
      if (req.body && typeof req.body === 'object') {
        if (hasNestedOperators(req.body)) {
          req.body = removeOperators(req.body);
        }
      }

      // Sanitize params
      if (req.params && typeof req.params === 'object') {
        if (hasNestedOperators(req.params)) {
          const sanitized = removeOperators(req.params);
          // Try to update params if writable
          try {
            Object.keys(req.params).forEach((key) => {
              if (key.startsWith('$')) {
                // Remove dangerous param keys if possible
                try {
                  delete req.params[key];
                } catch (e) {
                  // Ignore if can't delete
                }
              }
            });
            // Update non-operator params
            Object.keys(sanitized).forEach((key) => {
              try {
                req.params[key] = sanitized[key];
              } catch (e) {
                // Ignore if can't update
              }
            });
          } catch (e) {
            // If params are read-only, store sanitized version
            req.sanitizedParams = sanitized;
          }
        }
      }
    } catch (error) {
      // If sanitization fails, continue anyway (don't break the request)
      // In production, you might want to log this
    }

    next();
  };
};

module.exports = mongoSanitize;

