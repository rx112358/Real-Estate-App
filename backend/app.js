/**
 * Main Express Application
 * Sets up middleware, routes, error handling, and logging
 */
import express from 'express';
import cors from 'cors';
import { createPropertyRoutes } from './src/routes/properties.js';
import { createOwnerRoutes } from './src/routes/owners.js';
import { errorHandler, notFoundHandler } from './src/middleware/errorHandler.js';
import { responseMiddleware } from './src/utils/response.js';
import { requestLogger } from './src/utils/logger.js';
import TelegramStorage from './src/storage/telegram.storage.js';

const app = express();

// ─────────────────────────────────────────────
// Core Middleware
// ─────────────────────────────────────────────
app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));

// Logging middleware
app.use(requestLogger);

// Response helper middleware
app.use(responseMiddleware);

// ─────────────────────────────────────────────
// Initialize Storage
// ─────────────────────────────────────────────
const storage = new TelegramStorage(process.env.TELEGRAM_BOT_TOKEN);

// ─────────────────────────────────────────────
// Health Check Endpoint
// ─────────────────────────────────────────────
app.get('/health', (req, res) => {
  res.json({
    status: 'OK',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    environment: process.env.NODE_ENV || 'development'
  });
});

// ─────────────────────────────────────────────
// API Routes
// ─────────────────────────────────────────────
app.use('/api/properties', createPropertyRoutes(storage));
app.use('/api/owners', createOwnerRoutes(storage));

// ─────────────────────────────────────────────
// Error Handling (must be last)
// ─────────────────────────────────────────────

// 404 handler (before error handler)
app.use(notFoundHandler);

// Error handling middleware (must be last)
app.use(errorHandler);

export default app;
