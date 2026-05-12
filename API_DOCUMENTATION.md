# Real Estate Platform - API Documentation

## Overview

The Real Estate Platform provides a modern, production-grade API for property management and listing. The API uses Zod for validation, Winston for structured logging, and follows RESTful principles with standardized responses.

## Base URL

```
http://localhost:5000/api
```

## Response Format

All API responses follow a standardized format:

### Success Response

```json
{
  "success": true,
  "message": "Operation completed successfully",
  "data": {
    // Response payload
  },
  "metadata": {
    "timestamp": "2026-05-11T10:30:00.000Z"
  }
}
```

### Error Response

```json
{
  "success": false,
  "error": {
    "message": "Error description",
    "code": "ERROR_CODE",
    "details": {
      // Additional error details
    }
  },
  "metadata": {
    "timestamp": "2026-05-11T10:30:00.000Z"
  }
}
```

## Authentication

All protected endpoints require a Bearer token in the Authorization header:

```
Authorization: Bearer <your_token>
```

## Error Codes

- `VALIDATION_ERROR` - Request data failed validation
- `NOT_FOUND` - Resource not found
- `UNAUTHORIZED` - Missing or invalid authentication
- `FORBIDDEN` - Insufficient permissions
- `CONFLICT` - Resource already exists
- `INTERNAL_ERROR` - Server error
- `TIMEOUT_ERROR` - Request timeout
- `NETWORK_ERROR` - Network failure

## Endpoints

### Properties

#### GET /properties/:location
Get all properties in a location.

**Parameters:**
- `location` (string, required) - Location identifier (e.g., 'jp_nagar')

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "title": "Beautiful 2BHK Apartment",
      "location": "JP Nagar",
      "price": 15000,
      "distance": 2.5,
      "furnishing": "semi-furnished",
      "propertyType": "family",
      "rooms": "2",
      "gatedSociety": true,
      "amenities": ["WiFi", "Parking", "Gym"],
      "securityDeposit": 30000,
      "description": "...",
      "owner_id": "owner_123",
      "pictures": ["url1", "url2"],
      "created_at": "2026-05-11T10:00:00.000Z",
      "updated_at": "2026-05-11T10:00:00.000Z"
    }
  ],
  "metadata": {
    "timestamp": "2026-05-11T10:30:00.000Z",
    "count": 1
  }
}
```

#### POST /properties/:location/filter
Filter properties by criteria.

**Parameters:**
- `location` (string, required) - Location identifier
- Body (JSON):
  ```json
  {
    "minPrice": 10000,
    "maxPrice": 50000,
    "propertyType": "family",
    "furnishing": "semi-furnished",
    "maxDistance": 10,
    "minDeposit": 20000,
    "maxDeposit": 100000,
    "amenities": ["WiFi", "Parking"]
  }
  ```

**Response:**
```json
{
  "success": true,
  "data": {
    "properties": [...],
    "count": 5
  },
  "metadata": {
    "timestamp": "2026-05-11T10:30:00.000Z",
    "location": "jp_nagar"
  }
}
```

#### GET /properties/:location/:id
Get a specific property.

**Parameters:**
- `location` (string, required) - Location identifier
- `id` (integer, required) - Property ID

**Response:**
```json
{
  "success": true,
  "data": { /* property object */ },
  "metadata": {
    "timestamp": "2026-05-11T10:30:00.000Z"
  }
}
```

#### POST /properties/:location (Protected)
Create a new property.

**Parameters:**
- `location` (string, required) - Location identifier
- Body (JSON): Property data object

**Response:**
```json
{
  "success": true,
  "message": "Property created successfully",
  "data": { /* created property */ },
  "metadata": {
    "timestamp": "2026-05-11T10:30:00.000Z"
  }
}
```

#### PUT /properties/:location/:id (Protected)
Update a property.

**Parameters:**
- `location` (string, required) - Location identifier
- `id` (integer, required) - Property ID
- Body (JSON): Partial property data

**Response:**
```json
{
  "success": true,
  "message": "Property updated successfully",
  "data": { /* updated property */ },
  "metadata": {
    "timestamp": "2026-05-11T10:30:00.000Z"
  }
}
```

#### DELETE /properties/:location/:id (Protected)
Delete a property.

**Parameters:**
- `location` (string, required) - Location identifier
- `id` (integer, required) - Property ID

**Response:**
```json
{
  "success": true,
  "message": "Property deleted successfully",
  "data": { "id": 1 },
  "metadata": {
    "timestamp": "2026-05-11T10:30:00.000Z"
  }
}
```

#### POST /properties/:location/upload-image (Protected)
Upload an image for a property.

**Parameters:**
- `location` (string, required) - Location identifier
- Body (JSON):
  ```json
  {
    "imageData": "data:image/jpeg;base64,..."
  }
  ```

**Response:**
```json
{
  "success": true,
  "message": "Image uploaded successfully",
  "data": {
    "imageUrl": "/api/properties/image/file_id_xyz",
    "fileId": "file_id_xyz"
  },
  "metadata": {
    "timestamp": "2026-05-11T10:30:00.000Z"
  }
}
```

#### POST /properties/:location/:id/pictures (Protected)
Add a picture to a property.

**Parameters:**
- `location` (string, required) - Location identifier
- `id` (integer, required) - Property ID
- Body (JSON):
  ```json
  {
    "pictureUrl": "url_to_image"
  }
  ```

#### GET /properties/image/:fileId
Get a property image.

**Parameters:**
- `fileId` (string, required) - File identifier

**Response:** Image binary data

## Health Check

#### GET /health
Check API health status.

**Response:**
```json
{
  "status": "OK",
  "timestamp": "2026-05-11T10:30:00.000Z",
  "uptime": 3600,
  "environment": "development"
}
```

## Validation Rules

### Property Creation

- `title` (string): 3-255 characters
- `location` (string): 2+ characters
- `price` (number): positive integer
- `distance` (number): non-negative (optional)
- `furnishing` (enum): 'furnished', 'semi-furnished', 'unfurnished'
- `propertyType` (enum): 'bachelor', 'family', 'studio'
- `rooms` (string): valid number > 0
- `gatedSociety` (boolean): optional, default false
- `amenities` (array): strings, optional
- `securityDeposit` (number): non-negative, default 0
- `owner_id` (string): required

### Filter Criteria

- `minPrice` (number): default 0
- `maxPrice` (number): default 500000
- `propertyType` (enum): 'bachelor', 'family', 'studio', 'all'
- `furnishing` (enum): 'furnished', 'semi-furnished', 'unfurnished', 'all'
- `maxDistance` (number): 0-50, optional
- `minDeposit` (number): default 0
- `maxDeposit` (number): default 500000
- `amenities` (array): optional
- `gatedSociety` (boolean): optional

## Rate Limiting

API implements rate limiting:
- Window: 15 minutes
- Max requests: 100 per window
- Excess requests return 429 Too Many Requests

## Logging

All requests and errors are logged with structured JSON format including:
- Request method, path, status
- Response time
- User IP and User-Agent
- Error stack traces (development only)

Logs are available in:
- Console output (development)
- `logs/combined.log` (production)
- `logs/error.log` (errors only, production)

## Client Libraries

### JavaScript/Frontend

Use the provided `APIClient` in `frontend/lib/api.js`:

```javascript
import { apiClient } from '@/lib/api';

// Get properties
const properties = await apiClient.getProperties('jp_nagar', token);

// Filter properties
const filtered = await apiClient.filterProperties('jp_nagar', filters, token);

// Create property
const newProperty = await apiClient.createProperty('jp_nagar', data, token);
```

## Best Practices

1. **Error Handling**: Always check `error` response field
2. **Rate Limiting**: Implement backoff for retries
3. **Timeouts**: Default 30 seconds; adjust as needed
4. **Authentication**: Include valid tokens for protected endpoints
5. **Validation**: Validate data before sending to API

## Migration Guide

### From Old API Format to New

**Old:**
```javascript
const data = await fetch('/api/properties/jp_nagar');
const properties = Array.isArray(data) ? data : [];
```

**New:**
```javascript
import { apiClient } from '@/lib/api';
const response = await apiClient.getProperties('jp_nagar');
const properties = response.data || [];
```

## Support

For issues or questions, please refer to the main README.md in the project root.
