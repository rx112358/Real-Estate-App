/**
 * Owners Routes
 * API endpoints for owner CRUD operations
 */
import express from 'express';
import { OwnerService } from '../services/ownerService.js';
import { authMiddleware } from '../middleware/auth.js';

export const createOwnerRoutes = (storage) => {
  const router = express.Router();

  /**
   * GET /owners - Get all owners
   */
  router.get('/', authMiddleware, async (req, res, next) => {
    try {
      const ownerService = new OwnerService(storage);
      const owners = await ownerService.list();

      res.json({
        success: true,
        data: owners,
        count: owners.length
      });
    } catch (error) {
      next(error);
    }
  });

  /**
   * GET /owners/:id - Get a specific owner
   */
  router.get('/:id', authMiddleware, async (req, res, next) => {
    try {
      const { id } = req.params;
      const ownerService = new OwnerService(storage);
      const owner = await ownerService.read(parseInt(id));

      res.json({
        success: true,
        data: owner
      });
    } catch (error) {
      next(error);
    }
  });

  /**
   * POST /owners - Create a new owner (requires auth)
   */
  router.post('/', authMiddleware, async (req, res, next) => {
    try {
      const ownerData = req.body;
      const ownerService = new OwnerService(storage);
      const newOwner = await ownerService.create(ownerData);

      res.status(201).json({
        success: true,
        data: newOwner,
        message: 'Owner created successfully'
      });
    } catch (error) {
      next(error);
    }
  });

  /**
   * PUT /owners/:id - Update an owner (requires auth)
   */
  router.put('/:id', authMiddleware, async (req, res, next) => {
    try {
      const { id } = req.params;
      const ownerData = req.body;
      const ownerService = new OwnerService(storage);
      const updatedOwner = await ownerService.update(parseInt(id), ownerData);

      res.json({
        success: true,
        data: updatedOwner,
        message: 'Owner updated successfully'
      });
    } catch (error) {
      next(error);
    }
  });

  /**
   * DELETE /owners/:id - Delete an owner (requires auth)
   */
  router.delete('/:id', authMiddleware, async (req, res, next) => {
    try {
      const { id } = req.params;
      const ownerService = new OwnerService(storage);
      const result = await ownerService.delete(parseInt(id));

      res.json({
        success: true,
        data: result,
        message: 'Owner deleted successfully'
      });
    } catch (error) {
      next(error);
    }
  });

  /**
   * GET /owners/search?query=:query - Search owners
   */
  router.get('/search', authMiddleware, async (req, res, next) => {
    try {
      const { query } = req.query;

      if (!query) {
        return res.status(400).json({
          success: false,
          error: { message: 'Search query is required' }
        });
      }

      const ownerService = new OwnerService(storage);
      const results = await ownerService.search(query);

      res.json({
        success: true,
        data: results,
        count: results.length
      });
    } catch (error) {
      next(error);
    }
  });

  return router;
};
