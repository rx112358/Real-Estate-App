/**
 * Error Handler Middleware
 * Centralized error handling for all routes with structured logging
 */
import logger from '../utils/logger.js';
import { sendError } from '../utils/response.js';

export const errorHandler = (err, req, res, next) => {
  const statusCode = err.statusCode || err.status || 500;
  const errorCode = err.code || 'INTERNAL_ERROR';
  const message = err.message || 'Internal Server Error';

  // Log error with full context
  logger.error('Unhandled error', {
    path: req.path,
    method: req.method,
    statusCode,
    code: errorCode,
    message,
    stack: err.stack,
    userId: req.user?.id || 'anonymous'
  });

  // Don't expose stack traces in production
  const isDevelopment = process.env.NODE_ENV === 'development';
  const details = isDevelopment
    ? {
        message: err.message,
        stack: err.stack.split('\n').map((line) => line.trim())
      }
    : null;

  const response = sendError(message, errorCode, details, {
    path: req.path,
    method: req.method
  });

  res.status(statusCode).json(response);
};

/**
 * 404 Not Found Handler
 */
export const notFoundHandler = (req, res) => {
  logger.warn('Route not found', {
    path: req.path,
    method: req.method
  });

  const response = sendError(
    'Route not found',
    'NOT_FOUND',
    null,
    {
      path: req.path,
      method: req.method
    }
  );

  res.status(404).json(response);
};

/**
 * Create custom error class for consistent error handling
 */
export class ApiError extends Error {
  constructor(message, statusCode = 500, code = 'INTERNAL_ERROR') {
    super(message);
    this.statusCode = statusCode;
    this.code = code;
    this.name = 'ApiError';
  }
}

export default errorHandler;
