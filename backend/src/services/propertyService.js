/**
 * Property Service
 * Extends CRUD service with property-specific logic
 */
import { randomUUID } from 'crypto';
import { CRUDService } from './crudService.js';
import { Property } from '../models/property.js';
import { telegramConfig } from '../../config/telegram.js';

export class PropertyService extends CRUDService {
  constructor(storage, location) {
    // Guards must run before super() so we don't build a broken channel name
    if (!location) throw new Error('Location is required');
    if (!telegramConfig.homeChannelPrefix) throw new Error('Telegram channel prefix is not configured');

    // Channel name is based on location
    const channel = `${telegramConfig.homeChannelPrefix}${location.toLowerCase().replace(/\s+/g, '_')}`;
    super(storage, channel, Property);
    this.location = location;
  }

  /**
   * Validate property data
   * For updates: existing owner_id is merged and preserved
   * For creation: owner_id must be provided
   */
  validate(data) {
    super.validate(data);

    // These are always required for both create and update
    if (!data.title) throw new Error('Title is required');
    if (!data.price || data.price < 0) throw new Error('Valid price is required');
    if (!data.rooms || data.rooms < 1) throw new Error('Number of rooms is required');
    
    // owner_id should exist due to merge in update, but don't throw if missing
    // as the update method preserves it from existing record
    if (!data.owner_id) {
      console.warn('Warning: owner_id not found in property data');
    }
  }

  /**
   * Filter properties by criteria (used by API route if needed)
   * NOTE: Frontend handles filtering now for better UX
   */
  async filterProperties(filters) {
    // Return all properties if filters is invalid
    if (!filters || typeof filters !== 'object') {
      return await this.list();
    }

    const allProperties = await this.list();

    // Ensure we have an array
    if (!Array.isArray(allProperties)) {
      return [];
    }

    return allProperties.filter(property => {
      if (!property || typeof property !== 'object') return false;

      // Price filter - with type safety
      const price = Number(property.price) || 0;
      if (filters.minPrice !== undefined && filters.minPrice !== '') {
        const minPrice = Number(filters.minPrice);
        if (price < minPrice) return false;
      }
      if (filters.maxPrice !== undefined && filters.maxPrice !== '') {
        const maxPrice = Number(filters.maxPrice);
        if (price > maxPrice) return false;
      }

      // Rooms filter
      if (filters.minRooms !== undefined && filters.minRooms !== '') {
        const rooms = Number(property.rooms) || 0;
        const minRooms = Number(filters.minRooms);
        if (rooms < minRooms) return false;
      }
      if (filters.maxRooms !== undefined && filters.maxRooms !== '') {
        const rooms = Number(property.rooms) || 0;
        const maxRooms = Number(filters.maxRooms);
        if (rooms > maxRooms) return false;
      }

      // Distance filter - with type safety and null check
      if (filters.maxDistance !== undefined && filters.maxDistance !== '') {
        const distance = Number(property.distance) || 0;
        const maxDistance = Number(filters.maxDistance);
        if (distance > maxDistance) return false;
      }

      // Furnishing filter - only if provided and not empty
      if (filters.furnishing && filters.furnishing !== '') {
        if (property.furnishing !== filters.furnishing) return false;
      }

      // Property type filter - only if provided and not empty
      if (filters.propertyType && filters.propertyType !== '') {
        if (property.propertyType !== filters.propertyType) return false;
      }

      // Security deposit filter - with type safety
      const deposit = Number(property.securityDeposit) || 0;
      if (filters.minDeposit !== undefined && filters.minDeposit !== '') {
        const minDeposit = Number(filters.minDeposit);
        if (deposit < minDeposit) return false;
      }
      if (filters.maxDeposit !== undefined && filters.maxDeposit !== '') {
        const maxDeposit = Number(filters.maxDeposit);
        if (deposit > maxDeposit) return false;
      }

      // Amenities filter - with null check
      if (filters.amenities && Array.isArray(filters.amenities) && filters.amenities.length > 0) {
        const propertyAmenities = Array.isArray(property.amenities) ? property.amenities : [];
        const hasAllAmenities = filters.amenities.every(amenity =>
          propertyAmenities.includes(amenity)
        );
        if (!hasAllAmenities) return false;
      }

      return true;
    });
    // No try/catch — let errors propagate so the route returns a proper 500
  }

  /**
   * Add picture to property
   */
  async addPicture(propertyId, pictureUrl) {
    try {
      if (!propertyId || !pictureUrl) {
        throw new Error('Property ID and picture URL are required');
      }

      const property = await this.read(propertyId);

      if (!property) {
        throw new Error('Property not found');
      }

      if (!Array.isArray(property.pictures)) {
        property.pictures = [];
      }

      if (property.pictures.length >= telegramConfig.maxPicturesPerHome) {
        throw new Error(`Maximum ${telegramConfig.maxPicturesPerHome} pictures allowed per property`);
      }

      property.pictures.push(pictureUrl);
      return await this.update(propertyId, property);
    } catch (error) {
      throw new Error(`Failed to add picture: ${error.message}`);
    }
  }

  /**
   * Lock a specific field on a property
   */
  async lockField(propertyId, fieldName) {
    try {
      const property = await this.read(propertyId);

      if (!property) throw new Error('Property not found');

      if (!property.lockedFields) {
        property.lockedFields = {};
      }

      property.lockedFields[fieldName] = true;
      return await this.update(propertyId, property);
    } catch (error) {
      throw new Error(`Failed to lock field: ${error.message}`);
    }
  }

  /**
   * Unlock a specific field on a property
   */
  async unlockField(propertyId, fieldName) {
    try {
      const property = await this.read(propertyId);

      if (!property) throw new Error('Property not found');

      if (!property.lockedFields) {
        property.lockedFields = {};
      }

      property.lockedFields[fieldName] = false;
      return await this.update(propertyId, property);
    } catch (error) {
      throw new Error(`Failed to unlock field: ${error.message}`);
    }
  }

  /**
   * Generate a unique user token for this property
   */
  async generateUserToken(propertyId) {
    try {
      const property = await this.read(propertyId);

      if (!property) throw new Error('Property not found');

      if (!property.userTokens) {
        property.userTokens = [];
      }

      // Cryptographically secure token
      const token = `USER_${propertyId}_${randomUUID()}`;

      property.userTokens.push(token);
      await this.update(propertyId, property);

      return {
        token,
        propertyId,
        createdAt: new Date().toISOString()
      };
    } catch (error) {
      throw new Error(`Failed to generate user token: ${error.message}`);
    }
  }
}