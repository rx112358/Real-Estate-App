/**
 * Properties Routes
 * API endpoints for property CRUD operations with validation and error handling
 */
import express from 'express';
import { PropertyService } from '../services/propertyService.js';
import { authMiddleware } from '../middleware/auth.js';
import { telegramConfig } from '../../config/telegram.js';
import logger from '../utils/logger.js';
import { PropertyCreateSchema, PropertyUpdateSchema, PropertyFilterSchema } from '../validation/schemas.js';
import { ApiError } from '../middleware/errorHandler.js';

export const createPropertyRoutes = (storage) => {
  const router = express.Router();

  // ─────────────────────────────────────────────
  // STATIC / FIXED-PATH ROUTES
  // ─────────────────────────────────────────────

  /**
   * GET /api/properties/image/:fileId
   * Downloads image from Telegram and streams to browser
   * Handles Telegram file IDs and provides proxy access to stored images
   */
  router.get('/image/:fileId', async (req, res, next) => {
    try {
      let { fileId } = req.params;

      if (!fileId) {
        throw new ApiError('File ID is required', 400, 'INVALID_FILE_ID');
      }

      logger.info('Image fetch requested', { fileId: fileId.substring(0, 20) + '...' });

      // Normalize the file ID (handles composite references and URL formats)
      fileId = storage.normalizeFileId(fileId);

      if (!fileId || fileId.length < 10) {
        throw new ApiError('Invalid file ID format', 400, 'INVALID_FILE_ID');
      }

      try {
        // Get temporary direct link from Telegram
        const fileLink = await storage.bot.getFileLink(fileId);

        // Fetch the image
        const response = await fetch(fileLink);
        if (!response.ok) {
          throw new ApiError('Failed to fetch image from Telegram', 502, 'TELEGRAM_ERROR');
        }

        // Set headers for browser
        const contentType = response.headers.get('content-type') || 'image/jpeg';
        res.setHeader('Content-Type', contentType);
        res.setHeader('Cache-Control', 'public, max-age=86400');
        res.setHeader('Content-Disposition', 'inline');

        // Send buffer
        const arrayBuffer = await response.arrayBuffer();
        res.send(Buffer.from(arrayBuffer));

        logger.info('Image served successfully', { fileId: fileId.substring(0, 20) + '...' });
      } catch (telegramError) {
        logger.error('Telegram API error', { 
          error: telegramError.message,
          fileId: fileId.substring(0, 20) + '...',
          code: telegramError.code
        });
        throw new ApiError(
          'Unable to retrieve image from storage',
          502,
          'TELEGRAM_ERROR'
        );
      }
    } catch (error) {
      logger.error('Image proxy error', { 
        error: error.message, 
        fileId: req.params.fileId?.substring(0, 20) + '...' 
      });
      next(error);
    }
  });

  /**
   * POST /api/properties/:location/upload-image
   * Uploads image to Telegram channel
   */
  router.post('/:location/upload-image', authMiddleware, async (req, res, next) => {
    try {
      const { location } = req.params;
      const { imageData } = req.body;

      if (!imageData) {
        throw new ApiError('Image data (base64) is required', 400, 'MISSING_IMAGE_DATA');
      }

      if (!location) {
        throw new ApiError('Location is required', 400, 'MISSING_LOCATION');
      }

      const picturesChannelName = `${telegramConfig.homeChannelPrefix}${location.toLowerCase().replace(/\s+/g, '_')}${telegramConfig.picturesChannelSuffix}`;
      logger.info('Image upload started', { location, channelName: picturesChannelName });

      // Get channel ID
      const channelId = await storage.getChannelId(picturesChannelName);

      // Convert base64 to buffer
      const base64Data = imageData.replace(/^data:image\/\w+;base64,/, '');
      const imageBuffer = Buffer.from(base64Data, 'base64');

      // Send to Telegram
      const sent = await storage.bot.sendPhoto(channelId, imageBuffer, {
        caption: `Image for property in ${location}`,
        parse_mode: 'HTML'
      });

      const fileId = sent.photo[sent.photo.length - 1].file_id;
      const messageId = sent.message_id;

      logger.info('Image uploaded successfully', { fileId, messageId, location });

      res.status(201).sendSuccess(
        { imageUrl: `/api/properties/image/${fileId}`, fileId },
        'Image uploaded successfully'
      );
    } catch (error) {
      logger.error('Image upload failed', { error: error.message, location: req.params.location });
      next(error);
    }
  });

  /**
   * POST /api/properties/:location/filter
   * Filter properties by criteria
   */
  router.post('/:location/filter', async (req, res, next) => {
    try {
      const { location } = req.params;
      const filters = req.body;

      if (!location) {
        throw new ApiError('Location is required', 400, 'MISSING_LOCATION');
      }

      // Validate filters
      const filterValidation = PropertyFilterSchema.safeParse(filters);
      if (!filterValidation.success) {
        logger.warn('Filter validation failed', {
          location,
          errors: filterValidation.error.errors
        });
        throw new ApiError('Invalid filter parameters', 400, 'INVALID_FILTERS');
      }

      logger.info('Properties filter requested', { location, filterKeys: Object.keys(filters) });

      const propertyService = new PropertyService(storage, location);
      const filteredProperties = await propertyService.filterProperties(filterValidation.data);

      logger.info('Properties filtered successfully', {
        location,
        count: filteredProperties.length
      });

      res.sendSuccess(
        { properties: filteredProperties, count: filteredProperties.length },
        'Filtering completed successfully',
        { location }
      );
    } catch (error) {
      logger.error('Filter operation failed', { error: error.message, location: req.params.location });
      next(error);
    }
  });

  // ─────────────────────────────────────────────
  // COLLECTION ROUTES
  // ─────────────────────────────────────────────

  /**
   * GET /api/properties/:location
   * Get all properties in a location
   */
  router.get('/:location', async (req, res, next) => {
    try {
      const { location } = req.params;

      if (!location) {
        throw new ApiError('Location parameter is required', 400, 'MISSING_LOCATION');
      }

      logger.info('Properties list requested', { location });

      const propertyService = new PropertyService(storage, location);
      const properties = await propertyService.list();

      logger.info('Properties retrieved successfully', {
        location,
        count: Array.isArray(properties) ? properties.length : 0
      });

      res.sendSuccess(
        properties || [],
        'Properties retrieved successfully',
        { location, count: (properties || []).length }
      );
    } catch (error) {
      logger.error('Failed to fetch properties', { error: error.message, location: req.params.location });
      next(error);
    }
  });

  /**
   * POST /api/properties/:location
   * Create a new property
   */
  router.post('/:location', authMiddleware, async (req, res, next) => {
    try {
      const { location } = req.params;
      const propertyData = req.body;

      if (!location) {
        throw new ApiError('Location parameter is required', 400, 'MISSING_LOCATION');
      }

      // Validate property data
      const validation = PropertyCreateSchema.safeParse(propertyData);
      if (!validation.success) {
        let errorMessage = 'Unknown validation error';
        
        try {
          if (validation.error && validation.error.errors && Array.isArray(validation.error.errors)) {
            errorMessage = validation.error.errors
              .map(e => `${e.path?.join('.') || 'unknown'}: ${e.message}`)
              .join('; ');
          } else if (validation.error && validation.error.format) {
            errorMessage = JSON.stringify(validation.error.format());
          }
        } catch (parseErr) {
          logger.error('Failed to parse validation error', { error: parseErr.message, validationError: validation.error });
        }
        
        logger.warn('Property validation failed', {
          location,
          errors: errorMessage,
          data: propertyData,
          validationError: validation.error
        });
        throw new ApiError(
          `Invalid property data: ${errorMessage}`,
          400,
          'INVALID_PROPERTY_DATA'
        );
      }

      logger.info('Property creation started', { location, userId: req.user?.id });

      const propertyService = new PropertyService(storage, location);
      const newProperty = await propertyService.create(validation.data);

      logger.info('Property created successfully', {
        location,
        propertyId: newProperty.id,
        userId: req.user?.id
      });

      res.status(201).sendSuccess(newProperty, 'Property created successfully', { location });
    } catch (error) {
      logger.error('Property creation failed', {
        error: error.message,
        location: req.params.location,
        userId: req.user?.id
      });
      next(error);
    }
  });

  // ─────────────────────────────────────────────
  // ITEM-SPECIFIC ROUTES
  // ─────────────────────────────────────────────

  /**
   * GET /api/properties/:location/:id
   * Get a specific property
   */
  router.get('/:location/:id', async (req, res, next) => {
    try {
      const { location, id } = req.params;

      if (!location) {
        throw new ApiError('Location parameter is required', 400, 'MISSING_LOCATION');
      }

      const propertyId = parseInt(id);
      if (isNaN(propertyId)) {
        throw new ApiError('Invalid property ID format', 400, 'INVALID_ID');
      }

      logger.info('Property detail requested', { location, propertyId });

      const propertyService = new PropertyService(storage, location);
      const property = await propertyService.read(propertyId);

      if (!property) {
        logger.warn('Property not found', { location, propertyId });
        throw new ApiError('Property not found', 404, 'NOT_FOUND');
      }

      logger.info('Property retrieved successfully', { location, propertyId });

      res.sendSuccess(property, 'Property retrieved successfully', { location });
    } catch (error) {
      logger.error('Failed to fetch property', {
        error: error.message,
        location: req.params.location,
        id: req.params.id
      });
      next(error);
    }
  });

  /**
   * PUT /api/properties/:location/:id
   * Update a property
   */
  router.put('/:location/:id', authMiddleware, async (req, res, next) => {
    try {
      const { location, id } = req.params;
      const propertyData = req.body;

      if (!location) {
        throw new ApiError('Location parameter is required', 400, 'MISSING_LOCATION');
      }

      const propertyId = parseInt(id);
      if (isNaN(propertyId)) {
        throw new ApiError('Invalid property ID format', 400, 'INVALID_ID');
      }

      // Validate update data
      const validation = PropertyUpdateSchema.safeParse(propertyData);
      if (!validation.success) {
        const errorDetails = validation.error.errors.map(e => `${e.path.join('.')}: ${e.message}`).join('; ');
        logger.warn('Property update validation failed', {
          location,
          propertyId,
          errors: errorDetails
        });
        throw new ApiError(`Invalid property data: ${errorDetails}`, 400, 'INVALID_PROPERTY_DATA');
      }

      logger.info('Property update started', { location, propertyId, userId: req.user?.id });

      const propertyService = new PropertyService(storage, location);
      const updatedProperty = await propertyService.update(propertyId, validation.data);

      logger.info('Property updated successfully', {
        location,
        propertyId,
        userId: req.user?.id
      });

      res.sendSuccess(updatedProperty, 'Property updated successfully', { location });
    } catch (error) {
      logger.error('Property update failed', {
        error: error.message,
        location: req.params.location,
        id: req.params.id,
        userId: req.user?.id
      });
      next(error);
    }
  });

  /**
   * DELETE /api/properties/:location/:id
   * Delete a property
   */
  router.delete('/:location/:id', authMiddleware, async (req, res, next) => {
    try {
      const { location, id } = req.params;

      if (!location) {
        throw new ApiError('Location parameter is required', 400, 'MISSING_LOCATION');
      }

      const propertyId = parseInt(id);
      if (isNaN(propertyId)) {
        throw new ApiError('Invalid property ID format', 400, 'INVALID_ID');
      }

      logger.info('Property deletion started', { location, propertyId, userId: req.user?.id });

      const propertyService = new PropertyService(storage, location);
      await propertyService.delete(propertyId);

      logger.info('Property deleted successfully', {
        location,
        propertyId,
        userId: req.user?.id
      });

      res.sendSuccess({ id: propertyId }, 'Property deleted successfully', { location });
    } catch (error) {
      logger.error('Property deletion failed', {
        error: error.message,
        location: req.params.location,
        id: req.params.id,
        userId: req.user?.id
      });
      next(error);
    }
  });

  /**
   * POST /api/properties/:location/:id/pictures
   * Add picture to property
   */
  router.post('/:location/:id/pictures', authMiddleware, async (req, res, next) => {
    try {
      const { location, id } = req.params;
      const { pictureUrl } = req.body;

      if (!location) {
        throw new ApiError('Location parameter is required', 400, 'MISSING_LOCATION');
      }

      if (!pictureUrl) {
        throw new ApiError('Picture URL is required', 400, 'MISSING_PICTURE_URL');
      }

      const propertyId = parseInt(id);
      if (isNaN(propertyId)) {
        throw new ApiError('Invalid property ID format', 400, 'INVALID_ID');
      }

      logger.info('Picture addition started', { location, propertyId });

      const propertyService = new PropertyService(storage, location);
      const updatedProperty = await propertyService.addPicture(propertyId, pictureUrl);

      logger.info('Picture added successfully', { location, propertyId });

      res.sendSuccess(
        updatedProperty,
        'Picture added successfully',
        { location, propertyId }
      );
    } catch (error) {
      logger.error('Picture addition failed', {
        error: error.message,
        location: req.params.location,
        id: req.params.id
      });
      next(error);
    }
  });

  /**
   * POST /api/properties/:location/:id/lock-field
   * Lock a property field
   */
  router.post('/:location/:id/lock-field', authMiddleware, async (req, res, next) => {
    try {
      const { location, id } = req.params;
      const { fieldName } = req.body;

      if (!location) {
        throw new ApiError('Location parameter is required', 400, 'MISSING_LOCATION');
      }

      if (!fieldName) {
        throw new ApiError('Field name is required', 400, 'MISSING_FIELD_NAME');
      }

      const propertyId = parseInt(id);
      if (isNaN(propertyId)) {
        throw new ApiError('Invalid property ID format', 400, 'INVALID_ID');
      }

      logger.info('Field lock initiated', { location, propertyId, fieldName });

      const propertyService = new PropertyService(storage, location);
      const updatedProperty = await propertyService.lockField(propertyId, fieldName);

      logger.info('Field locked successfully', { location, propertyId, fieldName });

      res.sendSuccess(
        updatedProperty,
        `Field '${fieldName}' locked successfully`,
        { location, propertyId, fieldName }
      );
    } catch (error) {
      logger.error('Field lock failed', {
        error: error.message,
        location: req.params.location,
        id: req.params.id,
        fieldName: req.body.fieldName
      });
      next(error);
    }
  });

  /**
   * POST /api/properties/:location/:id/unlock-field
   * Unlock a property field
   */
  router.post('/:location/:id/unlock-field', authMiddleware, async (req, res, next) => {
    try {
      const { location, id } = req.params;
      const { fieldName } = req.body;

      if (!location) {
        throw new ApiError('Location parameter is required', 400, 'MISSING_LOCATION');
      }

      if (!fieldName) {
        throw new ApiError('Field name is required', 400, 'MISSING_FIELD_NAME');
      }

      const propertyId = parseInt(id);
      if (isNaN(propertyId)) {
        throw new ApiError('Invalid property ID format', 400, 'INVALID_ID');
      }

      logger.info('Field unlock initiated', { location, propertyId, fieldName });

      const propertyService = new PropertyService(storage, location);
      const updatedProperty = await propertyService.unlockField(propertyId, fieldName);

      logger.info('Field unlocked successfully', { location, propertyId, fieldName });

      res.sendSuccess(
        updatedProperty,
        `Field '${fieldName}' unlocked successfully`,
        { location, propertyId, fieldName }
      );
    } catch (error) {
      logger.error('Field unlock failed', {
        error: error.message,
        location: req.params.location,
        id: req.params.id,
        fieldName: req.body.fieldName
      });
      next(error);
    }
  });

  /**
   * POST /api/properties/:location/:id/generate-token
   * Generate user token for property
   */
  router.post('/:location/:id/generate-token', authMiddleware, async (req, res, next) => {
    try {
      const { location, id } = req.params;

      if (!location) {
        throw new ApiError('Location parameter is required', 400, 'MISSING_LOCATION');
      }

      const propertyId = parseInt(id);
      if (isNaN(propertyId)) {
        throw new ApiError('Invalid property ID format', 400, 'INVALID_ID');
      }

      logger.info('Token generation initiated', { location, propertyId, userId: req.user?.id });

      const propertyService = new PropertyService(storage, location);
      const tokenData = await propertyService.generateUserToken(propertyId);

      logger.info('Token generated successfully', {
        location,
        propertyId,
        userId: req.user?.id
      });

      res.status(201).sendSuccess(
        tokenData,
        'User token generated successfully',
        { location, propertyId }
      );
    } catch (error) {
      logger.error('Token generation failed', {
        error: error.message,
        location: req.params.location,
        id: req.params.id,
        userId: req.user?.id
      });
      next(error);
    }
  });

  return router;
};