/**
 * Zod Validation Schemas
 * Defines data validation for all API operations
 * Ensures type safety and consistent validation across endpoints
 */
import { z } from 'zod';

/**
 * Property Creation/Update Schema
 * Validates property data before persistence
 */
export const PropertyCreateSchema = z.object({
  title: z.string().min(3, 'Title must be at least 3 characters').max(255),
  location: z.string().min(2, 'Location must be at least 2 characters'),
  price: z.number().int().positive('Price must be a positive number'),
  distance: z.number().nonnegative('Distance must be non-negative').optional().nullable(),
  furnishing: z.enum(['furnished', 'semi-furnished', 'unfurnished']),
  propertyType: z.enum(['bachelor', 'family', 'studio']),
  rooms: z.union([
    z.string().regex(/^\d+(\.\d+)?$/, 'Rooms must be a valid number'),
    z.number().positive('Rooms must be greater than 0')
  ]),
  gatedSociety: z.boolean().optional().default(false),
  amenities: z.array(z.string()).default([]),
  securityDeposit: z.number().nonnegative('Security deposit must be non-negative').default(0),
  description: z.string().max(1000).optional().default(''),
  notes: z.string().max(1000).optional().default(''),
  owner_id: z.union([z.string().min(1), z.number()]).transform(String),
  pictures: z.array(z.string()).optional().default([]),
  lockedFields: z.object({
    description: z.boolean().optional().default(false)
  }).optional().default({
    description: false
  })
});

/**
 * Property Update Schema
 * Partial schema - allows updating specific fields
 * Excludes location (from URL) and makes owner_id optional
 */
export const PropertyUpdateSchema = z.object({
  title: z.string().min(3).max(255).optional(),
  price: z.number().int().positive().optional(),
  distance: z.number().nonnegative().optional().nullable(),
  furnishing: z.enum(['furnished', 'semi-furnished', 'unfurnished']).optional(),
  propertyType: z.enum(['bachelor', 'family', 'studio']).optional(),
  rooms: z.union([
    z.string().regex(/^\d+(\.\d+)?$/),
    z.number().positive()
  ]).optional(),
  gatedSociety: z.boolean().optional(),
  amenities: z.array(z.string()).optional(),
  securityDeposit: z.number().nonnegative().optional(),
  description: z.string().max(1000).optional(),
  notes: z.string().max(1000).optional(),
  owner_id: z.union([z.string().min(1), z.number()]).transform(String).optional(),
  pictures: z.array(z.string()).optional(),
  lockedFields: z.object({
    description: z.boolean().optional()
  }).optional()
});

/**
 * Property Filter Schema
 * Validates filter criteria for property searches
 */
export const PropertyFilterSchema = z.object({
  location: z.string().optional().default(''),
  minPrice: z.number().nonnegative().default(0),
  maxPrice: z.number().positive().default(500000),
  propertyType: z.enum(['bachelor', 'family', 'studio', 'all']).optional().default('all'),
  furnishing: z.enum(['furnished', 'semi-furnished', 'unfurnished', 'all']).optional().default('all'),
  minRooms: z.number().positive().optional().default(1),
  maxRooms: z.number().positive().optional().default(10),
  maxDistance: z.number().nonnegative().optional().default(50),
  minDeposit: z.number().nonnegative().default(0),
  maxDeposit: z.number().nonnegative().default(500000),
  amenities: z.array(z.string()).optional().default([]),
  gatedSociety: z.boolean().optional()
}).strict();

/**
 * Owner Schema
 * Validates owner data
 */
export const OwnerSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Invalid email address'),
  phone: z.string().regex(/^[0-9]{10}$/, 'Phone must be 10 digits'),
  address: z.string().optional().default('')
});

/**
 * Location Parameter Schema
 * Validates location parameters in URL
 */
export const LocationParamSchema = z.object({
  location: z.string().regex(/^[a-z_]+$/, 'Invalid location format')
});

/**
 * Property ID Parameter Schema
 */
export const PropertyIdParamSchema = z.object({
  id: z.string().regex(/^\d+$/, 'Invalid property ID').transform(Number)
});

/**
 * API Response Schema
 * Standardized response format
 */
export const ApiResponseSchema = z.object({
  success: z.boolean(),
  data: z.any().optional(),
  error: z.object({
    message: z.string(),
    code: z.string().optional(),
    details: z.any().optional()
  }).optional(),
  metadata: z.object({
    timestamp: z.string(),
    path: z.string().optional(),
    method: z.string().optional()
  }).optional()
});

/**
 * Validation helper function
 * Wraps Zod validation with proper error handling
 */
export function validateData(schema, data) {
  try {
    const validated = schema.parse(data);
    return { success: true, data: validated, errors: null };
  } catch (error) {
    if (error instanceof z.ZodError) {
      const fieldErrors = error.errors.reduce((acc, err) => {
        const path = err.path.join('.');
        acc[path] = err.message;
        return acc;
      }, {});
      return { success: false, data: null, errors: fieldErrors };
    }
    return { success: false, data: null, errors: { validation: error.message } };
  }
}

/**
 * Validation middleware factory
 * Creates middleware for validating request data against schema
 */
export function createValidationMiddleware(schema) {
  return (req, res, next) => {
    const validation = validateData(schema, req.body);
    if (!validation.success) {
      return res.status(400).json({
        success: false,
        error: {
          message: 'Validation failed',
          code: 'VALIDATION_ERROR',
          details: validation.errors
        }
      });
    }
    req.validated = validation.data;
    next();
  };
}
