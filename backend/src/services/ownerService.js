/**
 * Owner Service
 * Extends CRUD service for owner management
 */
import { CRUDService } from './crudService.js';
import { Owner } from '../models/owner.js';
import { telegramConfig } from '../../config/telegram.js';

export class OwnerService extends CRUDService {
  constructor(storage) {
    // All owners are stored in a single dedicated channel
    super(storage, telegramConfig.ownerChannel, Owner); //
  }

  /**
   * Validate owner data
   */
  validate(data) {
    super.validate(data);

    if (!data.name) throw new Error('Name is required');
    if (!data.phone) throw new Error('Phone number is required');
    if (!data.email) throw new Error('Email is required');

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(data.email)) {
      throw new Error('Valid email is required');
    }
  }

  /**
   * Search owners by name or phone
   */
  async search(query) {
    try {
      const allOwners = await this.list();
      const lowerQuery = query.toLowerCase();

      return allOwners.filter(owner => 
        owner.name.toLowerCase().includes(lowerQuery) ||
        owner.phone.includes(query)
      );
    } catch (error) {
      throw new Error(`Search operation failed: ${error.message}`);
    }
  }

  /**
   * Get owner by email
   */
  async getByEmail(email) {
    try {
      const allOwners = await this.list();
      return allOwners.find(owner => owner.email === email);
    } catch (error) {
      throw new Error(`Failed to get owner by email: ${error.message}`);
    }
  }
}