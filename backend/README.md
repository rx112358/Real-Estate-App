# 🏠 Real Estate Platform - Backend

A powerful, reusable CRUD framework for managing real estate properties with Telegram as the storage backend. Built with Express.js and designed to work with any storage provider (AWS, GCP, or Telegram).

## Features

- **Reusable CRUD Framework**: Generic `CRUDService` that works with any storage implementation
- **Storage Abstraction**: `StorageInterface` separates business logic from storage details
- **Telegram Integration**: Uses Telegram channels as a database for properties and owner data
- **Property Filtering**: Advanced filtering by price, distance, furnishing, amenities, etc.
- **Owner Management**: Track property owners with contact information
- **Picture Management**: Store up to 20 pictures per property
- **API Key Authentication**: Built-in authentication middleware for super-user access

## Architecture

```
backend/
├── config/
│   └── telegram.js              # Telegram configuration
├── src/
│   ├── middleware/
│   │   ├── auth.js              # API key authentication
│   │   └── errorHandler.js      # Centralized error handling
│   ├── models/
│   │   ├── property.js          # Property model
│   │   └── owner.js             # Owner model
│   ├── services/
│   │   ├── crudService.js       # Reusable CRUD framework
│   │   ├── propertyService.js   # Property-specific service
│   │   └── ownerService.js      # Owner-specific service
│   ├── storage/
│   │   ├── storage.interface.js # Storage abstraction interface
│   │   └── telegram.storage.js  # Telegram storage implementation
│   ├── routes/
│   │   ├── properties.js        # Property endpoints
│   │   └── owners.js            # Owner endpoints
│   └── app.js                   # Express app setup
├── server.js                    # Entry point
└── package.json                 # Dependencies
```

## Setup

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Environment
Copy `.env.example` to `.env` and fill in your values:
```bash
PORT=5000
TELEGRAM_BOT_TOKEN=your_bot_token
TELEGRAM_HOME_CHANNEL_PREFIX=realestatebot_
TELEGRAM_OWNER_CHANNEL=realestatebot_owners
TELEGRAM_PICTURES_CHANNEL_SUFFIX=_pictures
NODE_ENV=development
ADMIN_API_KEY=your_secret_api_key
```

### 3. Get Telegram Bot Token
1. Create a bot with [@BotFather](https://t.me/botfather) on Telegram
2. Copy the bot token
3. Create Telegram channels for storage (e.g., `realestatebot_bangalore`, `realestatebot_owners`)
4. Add your bot to these channels as an admin

### 4. Start the Server
```bash
npm run dev      # Development with nodemon
npm start        # Production
```

Server will run on `http://localhost:5000`

## API Endpoints

### Health Check
- `GET /health` - Server status

### Properties
- `GET /api/properties/:location` - List all properties in a location
- `GET /api/properties/:location/:id` - Get a specific property
- `POST /api/properties/:location` - Create property (requires API key)
- `PUT /api/properties/:location/:id` - Update property (requires API key)
- `DELETE /api/properties/:location/:id` - Delete property (requires API key)
- `POST /api/properties/:location/:id/pictures` - Add picture (requires API key)
- `POST /api/properties/:location/filter` - Filter properties

### Owners
- `GET /api/owners` - List all owners (requires API key)
- `GET /api/owners/:id` - Get specific owner (requires API key)
- `POST /api/owners` - Create owner (requires API key)
- `PUT /api/owners/:id` - Update owner (requires API key)
- `DELETE /api/owners/:id` - Delete owner (requires API key)
- `GET /api/owners/search?query=:query` - Search owners (requires API key)

## Authentication

Include `x-api-key` header in requests for protected endpoints:
```bash
curl -H "x-api-key: your_secret_api_key" http://localhost:5000/api/owners
```

## Storage Integration

### Using the CRUD Framework

```javascript
import { CRUDService } from './src/services/crudService.js';
import { Property } from './src/models/property.js';

const propertyService = new CRUDService(storage, 'channel_name', Property);

// Create
await propertyService.create(propertyData);

// Read
await propertyService.read(id);

// Update
await propertyService.update(id, updatedData);

// Delete
await propertyService.delete(id);

// List
await propertyService.list();
```

### Creating Custom Storage Implementation

```javascript
import { StorageInterface } from './src/storage/storage.interface.js';

export class CustomStorage extends StorageInterface {
  async create(channel, data) {
    // Your implementation
  }

  async read(channel, id) {
    // Your implementation
  }

  async update(channel, id, data) {
    // Your implementation
  }

  async delete(channel, id) {
    // Your implementation
  }

  async list(channel, filters) {
    // Your implementation
  }
}
```

## Example Requests

### Create a Property
```bash
curl -X POST http://localhost:5000/api/properties/Bangalore \
  -H "Content-Type: application/json" \
  -H "x-api-key: your_secret_api_key" \
  -d '{
    "title": "Modern 2BHK",
    "location": "Indiranagar",
    "price": 35000,
    "distance": 8.5,
    "furnishing": "furnished",
    "propertyType": "family",
    "rooms": 2,
    "gatedSociety": true,
    "amenities": ["WiFi", "Gym", "Pool"],
    "securityDeposit": 70000,
    "owner_id": 1
  }'
```

### Filter Properties
```bash
curl -X POST http://localhost:5000/api/properties/Bangalore/filter \
  -H "Content-Type: application/json" \
  -d '{
    "minPrice": 30000,
    "maxPrice": 50000,
    "propertyType": "family",
    "gatedSociety": true,
    "amenities": ["WiFi", "Pool"]
  }'
```

## Project Structure Explanation

- **Models**: Define data structures (Property, Owner)
- **Services**: Implement business logic with CRUD operations
- **Storage**: Abstract data persistence (currently Telegram, easily extensible)
- **Routes**: Define API endpoints
- **Middleware**: Authentication and error handling

## Future Enhancements

- [ ] Database integration (MongoDB, PostgreSQL)
- [ ] AWS S3/GCP Cloud Storage for pictures
- [ ] Advanced search and recommendations
- [ ] User authentication and profiles
- [ ] Rating and review system
- [ ] Email notifications

## Error Handling

All errors are centralized in the error handler middleware and return standardized responses:

```json
{
  "success": false,
  "error": {
    "status": 400,
    "message": "Error description"
  }
}
```

## License

MIT
