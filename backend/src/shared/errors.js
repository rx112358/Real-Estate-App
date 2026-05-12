/**
 * Centralized Error Definitions
 * Mapped via 'shared/' in jsconfig.json
 */

/**
 * Base class for all application-specific errors
 */
export class AppError extends Error {
  constructor(message, statusCode = 500) {
    super(message);
    this.name = this.constructor.name;
    this.statusCode = statusCode;
    this.isOperational = true; // Distinguishes known app errors from system crashes
    Error.captureStackTrace(this, this.constructor);
  }
}

/**
 * Specifically for input validation failures
 * Used by crudService.js and should be used by owner/property services
 */
export class ValidationError extends AppError {
  constructor(message) {
    super(message, 400); // 400 Bad Request
  }
}

/**
 * Specifically for missing records
 * Useful for the 'read' operations in your services
 */
export class NotFoundError extends AppError {
  constructor(message = 'Resource not found') {
    super(message, 404); // 404 Not Found
  }
}

/**
 * Specifically for storage connection or persistence failures
 */
export class StorageError extends AppError {
  constructor(message) {
    super(message, 503); // 503 Service Unavailable
  }
}