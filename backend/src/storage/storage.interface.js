/**
 * Storage Interface (Abstract)
 * Defines the contract for any storage implementation
 */
export class StorageInterface {
  async create(channel, data) {
    throw new Error('create() must be implemented');
  }

  async read(channel, id) {
    throw new Error('read() must be implemented');
  }

  async update(channel, id, data) {
    throw new Error('update() must be implemented');
  }

  async delete(channel, id) {
    throw new Error('delete() must be implemented');
  }

  async list(channel, filters = {}) {
    throw new Error('list() must be implemented');
  }

  async getChannelList(prefix) {
    throw new Error('getChannelList() must be implemented');
  }
}
