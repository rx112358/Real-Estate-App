/**
 * API Configuration Constants
 * Centralized API endpoints and configuration
 */

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

export const API_ENDPOINTS = {
  HEALTH: '/health',
  PROPERTIES_LIST: (location) => `/api/properties/${location}`,
  PROPERTY_DETAIL: (location, id) => `/api/properties/${location}/${id}`,
  PROPERTIES_FILTER: (location) => `/api/properties/${location}/filter`,
  PROPERTY_CREATE: (location) => `/api/properties/${location}`,
  PROPERTY_UPDATE: (location, id) => `/api/properties/${location}/${id}`,
  PROPERTY_DELETE: (location, id) => `/api/properties/${location}/${id}`,
  PROPERTY_UPLOAD_IMAGE: (location) => `/api/properties/${location}/upload-image`,
  PROPERTY_ADD_PICTURE: (location, id) => `/api/properties/${location}/${id}/pictures`,
  IMAGE_PROXY: (fileId) => `/api/properties/image/${fileId}`,
  OWNERS_LIST: '/api/owners',
  OWNER_CREATE: '/api/owners',
  OWNER_DETAIL: (id) => `/api/owners/${id}`
};

export const REQUEST_TIMEOUT = 30000; // 30 seconds
export const MAX_RETRIES = 3;
export const RETRY_DELAY = 1000; // 1 second

/**
 * API Error class for consistent error handling
 */
export class APIError extends Error {
  constructor(message, code = 'UNKNOWN_ERROR', statusCode = 500, details = null) {
    super(message);
    this.name = 'APIError';
    this.code = code;
    this.statusCode = statusCode;
    this.details = details;
  }
}

/**
 * Retry mechanism with exponential backoff
 */
async function retryWithBackoff(fn, maxRetries = MAX_RETRIES, delay = RETRY_DELAY) {
  for (let attempt = 0; attempt < maxRetries; attempt++) {
    try {
      return await fn();
    } catch (error) {
      if (attempt === maxRetries - 1) throw error;
      const waitTime = delay * Math.pow(2, attempt);
      await new Promise((resolve) => setTimeout(resolve, waitTime));
    }
  }
}

/**
 * API Client
 * Handles all API communication with error handling and validation
 */
export class APIClient {
  constructor(baseURL = API_BASE_URL) {
    this.baseURL = baseURL;
  }

  /**
   * Make an API request
   */
  async request(endpoint, options = {}) {
    const {
      method = 'GET',
      data = null,
      headers = {},
      token = null,
      retries = MAX_RETRIES,
      timeout = REQUEST_TIMEOUT
    } = options;

    const url = `${this.baseURL}${endpoint}`;

    const fetchOptions = {
      method,
      headers: {
        'Content-Type': 'application/json',
        ...headers,
        ...(token && { Authorization: `Bearer ${token}` })
      },
      signal: AbortSignal.timeout(timeout)
    };

    if (data) {
      fetchOptions.body = JSON.stringify(data);
    }

    try {
      const makeRequest = async () => {
        const response = await fetch(url, fetchOptions);

        // Handle non-OK responses
        if (!response.ok) {
          const errorData = await response.json().catch(() => ({}));
          throw new APIError(
            errorData.error?.message || `HTTP ${response.status}`,
            errorData.error?.code || `HTTP_${response.status}`,
            response.status,
            errorData.error?.details
          );
        }

        return await response.json();
      };

      // Retry failed requests
      const result = await retryWithBackoff(makeRequest, retries);

      // Validate response structure
      if (!result.success && result.error) {
        throw new APIError(
          result.error.message,
          result.error.code,
          400,
          result.error.details
        );
      }

      return result;
    } catch (error) {
      if (error instanceof APIError) {
        throw error;
      }

      // Handle fetch errors
      if (error.name === 'AbortError') {
        throw new APIError('Request timeout', 'TIMEOUT_ERROR', 408);
      }

      throw new APIError(
        error.message || 'Network request failed',
        'NETWORK_ERROR',
        0,
        error
      );
    }
  }

  /**
   * GET request
   */
  async get(endpoint, options = {}) {
    return this.request(endpoint, { ...options, method: 'GET' });
  }

  /**
   * POST request
   */
  async post(endpoint, data, options = {}) {
    return this.request(endpoint, { ...options, method: 'POST', data });
  }

  /**
   * PUT request
   */
  async put(endpoint, data, options = {}) {
    return this.request(endpoint, { ...options, method: 'PUT', data });
  }

  /**
   * DELETE request
   */
  async delete(endpoint, options = {}) {
    return this.request(endpoint, { ...options, method: 'DELETE' });
  }

  /**
   * Get properties list
   */
  async getProperties(location, token) {
    const response = await this.get(API_ENDPOINTS.PROPERTIES_LIST(location), { token });
    return response.data || [];
  }

  /**
   * Filter properties
   */
  async filterProperties(location, filters, token) {
    const response = await this.post(
      API_ENDPOINTS.PROPERTIES_FILTER(location),
      filters,
      { token }
    );
    return response.data?.properties || [];
  }

  /**
   * Get property detail
   */
  async getProperty(location, id, token) {
    const response = await this.get(
      API_ENDPOINTS.PROPERTY_DETAIL(location, id),
      { token }
    );
    return response.data;
  }

  /**
   * Create property
   */
  async createProperty(location, propertyData, token) {
    const response = await this.post(
      API_ENDPOINTS.PROPERTY_CREATE(location),
      propertyData,
      { token }
    );
    return response.data;
  }

  /**
   * Update property
   */
  async updateProperty(location, id, propertyData, token) {
    const response = await this.put(
      API_ENDPOINTS.PROPERTY_UPDATE(location, id),
      propertyData,
      { token }
    );
    return response.data;
  }

  /**
   * Delete property
   */
  async deleteProperty(location, id, token) {
    await this.delete(API_ENDPOINTS.PROPERTY_DELETE(location, id), { token });
  }

  /**
   * Upload image
   */
  async uploadImage(location, imageData, token) {
    const response = await this.post(
      API_ENDPOINTS.PROPERTY_UPLOAD_IMAGE(location),
      { imageData },
      { token }
    );
    return response.data;
  }

  /**
   * Add picture to property
   */
  async addPicture(location, propertyId, pictureUrl, token) {
    const response = await this.post(
      API_ENDPOINTS.PROPERTY_ADD_PICTURE(location, propertyId),
      { pictureUrl },
      { token }
    );
    return response.data;
  }
}

// Create default instance
export const apiClient = new APIClient();

/**
 * Hook-friendly fetch wrapper
 */
export async function fetchWithErrorHandling(endpoint, options = {}) {
  try {
    return await apiClient.get(endpoint, options);
  } catch (error) {
      // API request failed
  }
}
