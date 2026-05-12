/**
 * Main Express Application
 * Sets up middleware, routes, and error handling
 */
import express from 'express';
import cors from 'cors';
import { createPropertyRoutes } from 'routes/properties.js';
import { createOwnerRoutes } from 'routes/owners.js';
import { errorHandler } from 'middleware/errorHandler.js';
import TelegramStorage from 'storage/telegram.storage.js';

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Initialize storage
const storage = new TelegramStorage(process.env.TELEGRAM_BOT_TOKEN);

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

// API Routes
app.use('/api/properties', createPropertyRoutes(storage));
app.use('/api/owners', createOwnerRoutes(storage));

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: { message: 'Route not found' }
  });
});

// Error handling middleware (must be last)
app.use(errorHandler);

export default app;
