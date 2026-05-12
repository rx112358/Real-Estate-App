/**
 * API Response Utilities
 * Standardizes API responses for consistent client handling
 */
import logger from './logger.js';

/**
 * Success Response Format
 * @param {*} data - Response payload
 * @param {string} message - Optional success message
 * @param {object} metadata - Optional metadata
 */
export function sendSuccess(data, message = 'Success', metadata = {}) {
  return {
    success: true,
    message,
    data,
    metadata: {
      timestamp: new Date().toISOString(),
      ...metadata
    }
  };
}

/**
 * Error Response Format
 * @param {string} message - Error message
 * @param {string} code - Error code
 * @param {*} details - Additional error details
 * @param {object} metadata - Optional metadata
 */
export function sendError(message, code = 'INTERNAL_ERROR', details = null, metadata = {}) {
  return {
    success: false,
    error: {
      message,
      code,
      ...(details && { details })
    },
    metadata: {
      timestamp: new Date().toISOString(),
      ...metadata
    }
  };
}

/**
 * Paginated Response Format
 * @param {array} items - Array of items
 * @param {number} total - Total count
 * @param {number} page - Current page
 * @param {number} pageSize - Items per page
 */
export function sendPaginated(items, total, page = 1, pageSize = 20) {
  const totalPages = Math.ceil(total / pageSize);
  return {
    success: true,
    data: items,
    pagination: {
      total,
      page,
      pageSize,
      totalPages,
      hasNextPage: page < totalPages,
      hasPrevPage: page > 1
    },
    metadata: {
      timestamp: new Date().toISOString()
    }
  };
}

/**
 * Response middleware
 * Adds helper methods to response object
 */
export function responseMiddleware(req, res, next) {
  res.sendSuccess = (data, message, metadata) => {
    const response = sendSuccess(data, message, metadata);
    res.status(200).json(response);
    logger.info('Success response', {
      path: req.path,
      method: req.method,
      status: 200
    });
  };

  res.sendError = (message, code, details, statusCode = 500, metadata) => {
    const response = sendError(message, code, details, metadata);
    res.status(statusCode).json(response);
    logger.warn('Error response', {
      path: req.path,
      method: req.method,
      status: statusCode,
      code
    });
  };

  res.sendPaginated = (items, total, page, pageSize) => {
    const response = sendPaginated(items, total, page, pageSize);
    res.status(200).json(response);
  };

  next();
}
