/**
 * Generic CRUD Service
 * Reusable framework that works with any storage implementation
 * Updated to use modern Path Mapping for internal architecture
 */

// Utilizing the 'shared/' path mapping from jsconfig.json
import { ValidationError } from '../shared/errors.js';

export class CRUDService {
  /**
   * @param {Object} storage - Instance from './src/storage/' or 'shared/' adapters
   * @param {string} channel - The specific Telegram/AWS/GCP identifier
   * @param {Function} Model - The class constructor from 'models/'
   */
  constructor(storage, channel, Model) {
    this.storage = storage;
    this.channel = channel;
    this.Model = Model;
  }

  /**
   * Create a new record
   */
  async create(data) {
    try {
      this.validate(data);
      const model = new this.Model(data);
      const result = await this.storage.create(this.channel, model.toJSON()); //
      return result;
    } catch (error) {
      throw new Error(`Create operation failed: ${error.message}`);
    }
  }

  /**
   * Read a specific record
   */
  async read(id) {
    try {
      const data = await this.storage.read(this.channel, id);
      return new this.Model(data).toJSON(); //
    } catch (error) {
      throw new Error(`Read operation failed: ${error.message}`);
    }
  }

  /**
   * Update an existing record
   * Fetches the existing record and merges with the new data for partial updates
   */
  async update(id, data) {
    try {
      // Get existing record to merge with new data
      const existingData = await this.storage.read(this.channel, id);
      
      // Merge existing data with new data (new data takes precedence)
      const mergedData = { ...existingData, ...data, id };
      
      // Validate the merged data
      this.validate(mergedData);
      
      // Create model with merged data
      const model = new this.Model(mergedData);
      model.id = id;
      model.updated_at = new Date().toISOString();
      
      const result = await this.storage.update(this.channel, id, model.toJSON());
      return result;
    } catch (error) {
      throw new Error(`Update operation failed: ${error.message}`);
    }
  }

  /**
   * Delete a record
   */
  async delete(id) {
    try {
      const result = await this.storage.delete(this.channel, id);
      return result;
    } catch (error) {
      throw new Error(`Delete operation failed: ${error.message}`);
    }
  }

  /**
   * List records with optional filters
   */
  async list(filters = {}) {
    try {
      const records = await this.storage.list(this.channel, filters);
      return records.map(record => new this.Model(record).toJSON()); //
    } catch (error) {
      throw new Error(`List operation failed: ${error.message}`);
    }
  }

  /**
   * Validate model data
   * Uses the ValidationError helper mapped via 'shared/'
   */
  validate(data) {
    if (!data) {
      throw new ValidationError('Data is required'); //
    }
  }
}