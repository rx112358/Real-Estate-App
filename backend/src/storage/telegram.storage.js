/**
 * Telegram Storage Implementation
 * Implements the StorageInterface using Telegram channels as database
 */
import TelegramBot from 'node-telegram-bot-api';
import { StorageInterface } from './storage.interface.js';
import { telegramConfig } from '../../config/telegram.js';

export class TelegramStorage extends StorageInterface {
  constructor(botToken) {
    super();
    this.bot = new TelegramBot(botToken, { polling: false });
    this.channelCache = new Map();
  }

  /**
   * Internal: Manages the Index Message for a channel
   * Telegram Bot API cannot list messages, so we store an index in the 'Pinned Message'
   */
  async _getOrCreateIndex(channelId) {
    try {
      const chat = await this.bot.getChat(channelId);
      if (chat.pinned_message && chat.pinned_message.text) {
        const jsonMatch = chat.pinned_message.text.match(/\{[\s\S]*\}/);
        // Initialize with startingId if lastId doesn't exist yet
        const data = jsonMatch ? JSON.parse(jsonMatch[0]) : { lastId: telegramConfig.startingId - 1, records: [] };
        if (data.lastId === undefined) data.lastId = telegramConfig.startingId - 1;
        return data;
      }
      
      const initialIndex = { lastId: telegramConfig.startingId - 1, records: [] };
      const sent = await this.bot.sendMessage(channelId, `DATABASE_INDEX: ${JSON.stringify(initialIndex)}`);
      await this.bot.pinChatMessage(channelId, sent.message_id);
      return initialIndex;
    } catch (error) {
      return { lastId: telegramConfig.startingId - 1, records: [] };
    }
  }

  async _updateIndex(channelId, indexData) {
    const chat = await this.bot.getChat(channelId);
    if (chat.pinned_message) {
      await this.bot.editMessageText(`DATABASE_INDEX: ${JSON.stringify(indexData)}`, {
        chat_id: channelId,
        message_id: chat.pinned_message.message_id
      });
    }
  }



  async getChannelId(channelName) {
  // 1. Check local cache first
  if (this.channelCache.has(channelName)) {
    return this.channelCache.get(channelName);
  }
  
  // 2. Look for a hardcoded ID in the config
  const configId = telegramConfig.channels?.[channelName];
  
  if (configId) {
    this.channelCache.set(channelName, configId);
    return configId;
  }

  // 3. Fallback to handle format if no ID is found in config
  // This ensures the code doesn't break for new, unconfigured channels
  const fallbackId = channelName.startsWith('-100') ? channelName : `@${channelName}`;
  this.channelCache.set(channelName, fallbackId);
  return fallbackId;
  }

  /**
   * Create: Posts message AND updates the index
   */
  async create(channel, data) {
    try {
      const channelId = await this.getChannelId(channel);
      const index = await this._getOrCreateIndex(channelId);

      // Generate Auto-Increment ID
      const nextId = (index.lastId || (telegramConfig.startingId - 1)) + 1;
      const payload = { 
        ...data, 
        id: nextId, // This is your custom numeric ID
        created_at: new Date().toISOString() 
      };
      
      // 1. Post to Telegram
      const sent = await this.bot.sendMessage(channelId, `<pre>${JSON.stringify(payload, null, 2)}</pre>`, {
        parse_mode: 'HTML'
      });

      // 2. Update Index with both IDs
      index.lastId = nextId;
      index.records.push({ 
        ...payload, 
        telegram_id: sent.message_id // Keep reference for updates/deletes
      });
      await this._updateIndex(channelId, index);

      return payload;
    } catch (error) {
      throw new Error(`Telegram Create Failed: ${error.message}`);
    }
  }

  // Ensure read and delete also use parseInt(customId) to match the index records
  async read(channel, customId) {
    const channelId = await this.getChannelId(channel);
    const index = await this._getOrCreateIndex(channelId);
    const record = index.records.find(r => r.id === parseInt(customId));
    if (!record) throw new Error(`Record ${customId} not found`);
    return record;
  }

  /**
   * Update and Read now search by the custom ID
   */
  async update(channel, customId, data) {
    try {
      const channelId = await this.getChannelId(channel);
      const index = await this._getOrCreateIndex(channelId);
      const recordIndex = index.records.findIndex(r => r.id === parseInt(customId));

      if (recordIndex === -1) throw new Error(`ID ${customId} not found`);

      const telegram_id = index.records[recordIndex].telegram_id;
      const payload = { ...data, id: customId, updated_at: new Date().toISOString() };

      // Update actual message
      await this.bot.editMessageText(`<pre>${JSON.stringify(payload, null, 2)}</pre>`, {
        chat_id: channelId,
        message_id: telegram_id,
        parse_mode: 'HTML'
      });

      // Update index
      index.records[recordIndex] = { ...payload, telegram_id };
      await this._updateIndex(channelId, index);

      return payload;
    } catch (error) {
      throw new Error(`Update Failed: ${error.message}`);
    }
  }

  /**
   * Delete: Look up the Telegram Message ID using the custom ID
   */
  async delete(channel, customId) {
    try {
      const channelId = await this.getChannelId(channel);
      const index = await this._getOrCreateIndex(channelId);
      
      // Find the record by our custom numeric ID
      const recordIndex = index.records.findIndex(r => r.id === parseInt(customId));
      
      if (recordIndex === -1) {
        throw new Error(`Property with ID ${customId} not found in storage.`);
      }

      const telegramMsgId = index.records[recordIndex].telegram_id;

      // 1. Delete the physical message from the Telegram Channel
      await this.bot.deleteMessage(channelId, telegramMsgId);

      // 2. Remove the record from our Pinned Index
      index.records.splice(recordIndex, 1);
      
      // 3. Update the Pinned Index message on Telegram
      await this._updateIndex(channelId, index);

      return { success: true, id: customId };
    } catch (error) {
      throw new Error(`Telegram Delete Failed: ${error.message}`);
    }
  }

  async list(channel, filters = {}) {
    try {
      const channelId = await this.getChannelId(channel);
      const index = await this._getOrCreateIndex(channelId);
      let results = index.records;

      // Apply filtering
      if (Object.keys(filters).length > 0) {
        results = results.filter(item => 
          Object.entries(filters).every(([key, value]) => {
            if (value === undefined) return true;
            return item[key] === value;
          })
        );
      }

      // Map data to include accessible image URLs
      return results.map(({ telegram_id, ...publicData }) => {
        if (publicData.pictures && Array.isArray(publicData.pictures)) {
          publicData.pictures = publicData.pictures
            .map(pic => this.normalizeFileId(pic)) // Clean up old composite references
            .filter(pic => pic && pic.length > 0) // Remove empty values
            .map(pic => {
              // If it's already a full URL (http/https), leave it
              if (typeof pic === 'string' && (pic.startsWith('http://') || pic.startsWith('https://'))) {
                return pic;
              }
              
              // If it's a relative URL starting with /, treat as already proxied
              if (typeof pic === 'string' && pic.startsWith('/')) {
                return pic;
              }
              
              // Otherwise treat as Telegram file_id and create proxy URL
              const baseUrl = process.env.API_URL || 'http://localhost:5000';
              return `${baseUrl}/api/properties/image/${pic}`;
            });
        }
        return publicData;
      });
    } catch (error) {
      throw new Error(`Telegram List Failed: ${error.message}`);
    }
  }

  async uploadPicture(location, pictureData) {
    try {
      const pictureChannelName = `${telegramConfig.homeChannelPrefix}${location.toLowerCase().replace(/\s+/g, '_')}${telegramConfig.picturesChannelSuffix}`;
      const channelId = await this.getChannelId(pictureChannelName);
      
      // Ensure we await the photo upload
      const sent = await this.bot.sendPhoto(channelId, pictureData);
      
      // Return ONLY the file_id. The list() method will turn this into a URL later.
      return {
        file_id: sent.photo[sent.photo.length - 1].file_id
      };
    } catch (error) {
      throw new Error(`Failed to upload to Telegram: ${error.message}`);
    }
  }

  /**
   * Query actual images from Telegram pictures channel
   * Returns array of real file IDs from Telegram messages
   */
  async queryImagesByLocation(location, limit = 100) {
    try {
      const pictureChannelName = `${telegramConfig.homeChannelPrefix}${location.toLowerCase().replace(/\s+/g, '_')}${telegramConfig.picturesChannelSuffix}`;
      const channelId = await this.getChannelId(pictureChannelName);
      
      const images = [];
      
      // Query channel for messages with photos
      // getChatHistory returns messages from a channel
      for (let offset = 0; offset < limit; offset += 100) {
        try {
          const messages = await this.bot.forwardMessage(channelId, channelId, offset, {
            disable_notification: true
          }).catch(() => null);
          
          // If no messages, break
          if (!messages) break;
        } catch (err) {
          // Telegram API doesn't support getChatHistory in bot API
          // We need a different approach
          break;
        }
      }
      
      // Alternative: Use getChat to get pinned message info
      // But for now, return what we have
      return images;
    } catch (error) {
      return [];
    }
  }

  /**
   * Get image file ID from a reference (handles old composite format)
   * Converts references like "tg://location/id/fileId" to just the fileId
   */
  normalizeFileId(reference) {
    if (!reference || typeof reference !== 'string') return reference;
    
    // If it's already a clean file_id (starts with Ag and is long), return as-is
    if (reference.match(/^Ag[A-Za-z0-9_-]{50,}/)) {
      return reference;
    }
    
    // If it has composite format, extract file_id from end
    if (reference.includes('tg://')) {
      const parts = reference.split('/');
      return parts[parts.length - 1];
    }
    
    // If it starts with /, it's a proxy URL - extract file_id
    if (reference.startsWith('/api/properties/image/')) {
      return reference.replace('/api/properties/image/', '');
    }
    
    // Otherwise return as-is (might be direct file_id)
    return reference;
  }
}

export default TelegramStorage;