/**
 * Winston Logger Configuration
 * Provides structured logging for the application
 * Supports JSON formatting for production and console formatting for development
 */
import winston from 'winston';

const LOG_LEVEL = process.env.LOG_LEVEL || 'info';
const NODE_ENV = process.env.NODE_ENV || 'development';

/**
 * Custom format for console output (development)
 */
const consoleFormat = winston.format.combine(
  winston.format.colorize(),
  winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
  winston.format.printf(({ timestamp, level, message, ...metadata }) => {
    let meta = '';
    if (Object.keys(metadata).length > 0) {
      meta = JSON.stringify(metadata, null, 2);
    }
    return `${timestamp} [${level}]: ${message} ${meta}`;
  })
);

/**
 * JSON format for production logging
 */
const jsonFormat = winston.format.combine(
  winston.format.timestamp({ format: 'iso' }),
  winston.format.json(),
  winston.format.printf(({ timestamp, level, message, ...metadata }) => {
    return JSON.stringify({
      timestamp,
      level,
      message,
      ...metadata
    });
  })
);

/**
 * Create logger instance
 */
const logger = winston.createLogger({
  level: LOG_LEVEL,
  format: NODE_ENV === 'production' ? jsonFormat : consoleFormat,
  defaultMeta: { service: 'real-estate-api' },
  transports: [
    new winston.transports.Console({
      format: NODE_ENV === 'production' ? jsonFormat : consoleFormat
    })
  ]
});

/**
 * Add file transports in production
 */
if (NODE_ENV === 'production') {
  logger.add(
    new winston.transports.File({
      filename: './logs/error.log',
      level: 'error',
      format: jsonFormat
    })
  );
  logger.add(
    new winston.transports.File({
      filename: './logs/combined.log',
      format: jsonFormat
    })
  );
}

export default logger;

/**
 * Request logging middleware
 * Logs HTTP requests with method, path, and status
 */
export const requestLogger = (req, res, next) => {
  const startTime = Date.now();

  // Capture response finish event
  res.on('finish', () => {
    const duration = Date.now() - startTime;
    const logData = {
      method: req.method,
      path: req.path,
      status: res.statusCode,
      duration: `${duration}ms`,
      ip: req.ip,
      userAgent: req.get('user-agent')
    };

    if (res.statusCode >= 500) {
      logger.error('Server error', logData);
    } else if (res.statusCode >= 400) {
      logger.warn('Client error', logData);
    } else {
      logger.info('Request completed', logData);
    }
  });

  next();
};
