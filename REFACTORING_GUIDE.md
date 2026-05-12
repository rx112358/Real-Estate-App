# Real Estate Platform - Refactoring Guide

## Overview

This document outlines the comprehensive refactoring and improvements made to the Real Estate Platform, including code quality enhancements, mobile-first design, backend-frontend alignment, and industry best practices.

## 🎯 Key Improvements

### 1. Code Quality & Standards

#### ESLint & Prettier Configuration
- **Backend**: Strict ESLint rules with Node.js/ES6 support
- **Frontend**: Extended Next.js with React-specific rules
- **Prettier**: Consistent code formatting across both projects
- **Configuration Files**:
  - `.eslintrc.json` - Linting rules
  - `.prettierrc.json` - Code formatting rules

**Usage:**
```bash
# Backend
npm run lint        # Run ESLint
npm run lint:fix   # Fix ESLint violations

# Frontend  
npm run lint        # Run ESLint
npm run lint:fix   # Fix ESLint violations
```

#### Code Organization
- **SOLID Principles**: Single responsibility per function/module
- **Modular Logic**: Separated concerns (validation, logging, routing)
- **Clear Naming**: Self-documenting code with descriptive names
- **Documentation**: JSDoc comments for complex logic

### 2. Resilience & Error Handling

#### Graceful Failures
- Global error handler middleware
- Try-catch blocks throughout
- Unhandled rejection prevention
- Meaningful error messages

#### Input Validation
- **Zod Schema Validation**: Type-safe validation with detailed error messages
- **Request Validation Middleware**: Automatic validation on all POST/PUT requests
- **Type Coercion**: Safe number/string conversions
- **Sanitization**: Protection against injection attacks

**Validation Schemas** (`backend/src/validation/schemas.js`):
```javascript
- PropertyCreateSchema
- PropertyUpdateSchema
- PropertyFilterSchema
- OwnerSchema
- LocationParamSchema
```

#### Error Handling Architecture
```
Request → Validation Middleware → Route Handler → Service
    ↓                                              ↓
  Errors are caught and passed to error handler
    ↓
Error Handler → Logger → Response
```

### 3. Security & Environment

#### Secret Management
- Environment variables for all sensitive data
- `.env.example` templates for reference
- No hardcoded credentials
- Separate configs per environment

**Required Environment Variables**:
```
Backend:
- TELEGRAM_BOT_TOKEN
- NODE_ENV
- PORT
- LOG_LEVEL
- CORS_ORIGIN
- JWT_SECRET (future auth)

Frontend:
- NEXT_PUBLIC_API_URL
```

#### Principle of Least Privilege
- API endpoints require authentication where needed
- Field-level access control on properties
- User tokens for restricted data access
- No unnecessary permission grants

### 4. Observability & Deployment

#### Structured Logging
**Winston Logger Configuration** (`backend/src/utils/logger.js`):
- JSON format for production
- Console format for development
- Different log levels (INFO, WARN, ERROR)
- File rotation support
- Contextual metadata (userId, path, method, status)

**Log Examples**:
```json
{
  "timestamp": "2026-05-11T10:30:00.000Z",
  "level": "info",
  "message": "Property created successfully",
  "propertyId": 123,
  "userId": "user_456",
  "service": "real-estate-api"
}
```

#### Health Checks
- `/health` endpoint returns:
  - Status
  - Uptime
  - Environment
  - Timestamp

#### Response Standardization
**Response Utilities** (`backend/src/utils/response.js`):
- `sendSuccess(data, message, metadata)`
- `sendError(message, code, details)`
- `sendPaginated(items, total, page, pageSize)`
- Response middleware adds helpers to response object

### 5. Backend-Frontend Alignment

#### API Response Format Consistency

**Before:**
```javascript
// Inconsistent responses
res.json(Array.isArray(properties) ? properties : [])
res.status(201).json(newProperty)
res.status(400).json({ error: 'message' })
```

**After:**
```javascript
// Consistent standardized format
res.sendSuccess(properties, 'Properties retrieved')
res.status(201).sendSuccess(newProperty, 'Property created')
res.sendError('Invalid data', 'VALIDATION_ERROR', details, 400)
```

#### Frontend API Client
**APIClient** (`frontend/lib/api.js`):
- Centralized API communication
- Automatic retry logic with exponential backoff
- Timeout handling
- Error normalization
- Bearer token support

**Usage**:
```javascript
import { apiClient } from '@/lib/api';

// Get properties
const properties = await apiClient.getProperties(location, token);

// Filter with retry
const filtered = await apiClient.filterProperties(location, filters, token);

// Error handling
try {
  await apiClient.createProperty(location, data, token);
} catch (error) {
  if (error instanceof APIError) {
    console.log(error.code, error.message);
  }
}
```

#### Data Model Alignment

**Backend Property Model** (`backend/src/models/property.js`):
```javascript
{
  id, title, location, price, distance,
  furnishing, propertyType, rooms,
  gatedSociety, amenities, securityDeposit,
  description, owner_id, pictures,
  lockedFields, userTokens,
  created_at, updated_at
}
```

**Frontend Expects**:
- Exact same property structure
- Proper null/undefined handling
- Type-safe field access

### 6. Mobile-First Design

#### FilterSidebar Component (Mobile Optimization)
- **Desktop**: Sticky sidebar (lg+ screens)
- **Mobile**: Bottom sheet modal with backdrop
- **Responsive**: Smooth transitions
- **Touch-friendly**: Larger tap targets on mobile

**Features**:
- Collapsible sections to reduce mobile scrolling
- Full-width mobile interface
- Floating action button for filter access
- Apply/Reset buttons clearly visible

**Breakpoints**:
- `sm:` - Small devices (640px+)
- `lg:` - Large devices (1024px+)

#### PropertyCard Component (Mobile-First)
- **Image**: Responsive aspect ratios (square on mobile, video on desktop)
- **Typography**: Scalable text sizes
- **Badges**: Adaptive positioning and sizing
- **Spacing**: Consistent mobile-optimized padding
- **Interactions**: Tap feedback on mobile (active:scale-95)

**Mobile Improvements**:
- 2-column grid on small devices
- 3-column grid on desktop
- Image lazy loading
- Error handling for missing images

#### Properties Page Layout
- **Mobile**: Single column, full-width
- **Desktop**: Sidebar + 3-column grid
- **Responsive Breakpoints**:
  - Mobile (default): Filters as bottom sheet
  - Desktop (lg): Sidebar layout

**Mobile UI Features**:
- Floating filter button
- Slide-up filter panel
- Backdrop dismissal
- Smooth scrolling
- Touch-optimized spacing

### 7. Component Improvements

#### Header Component
- Sticky navigation
- Mobile hamburger menu
- Search functionality
- User account access

#### LocationSelector Component
- Quick location switching
- Mobile-friendly dropdown
- Highlight current location
- Smooth transitions

#### PropertyModal Component
- Full property details
- Image carousel
- Contact/inquiry buttons
- Share functionality
- Mobile-optimized modal
- Scrollable on small screens

### 8. Frontend Utilities

#### API Constants (`frontend/lib/api.js`)
```javascript
API_ENDPOINTS.PROPERTIES_LIST(location)
API_ENDPOINTS.PROPERTIES_FILTER(location)
API_ENDPOINTS.PROPERTY_CREATE(location)
API_ENDPOINTS.PROPERTY_UPDATE(location, id)
API_ENDPOINTS.PROPERTY_DELETE(location, id)
API_ENDPOINTS.PROPERTY_UPLOAD_IMAGE(location)
API_ENDPOINTS.IMAGE_PROXY(fileId)
```

#### Error Handling
```javascript
// APIError class
new APIError(message, code, statusCode, details)

// Retry logic
retryWithBackoff(fn, maxRetries, delay)

// Timeout handling (default 30s)
AbortSignal.timeout(REQUEST_TIMEOUT)
```

## 🚀 Getting Started

### Backend Setup
```bash
cd backend

# Install dependencies
npm install

# Create .env file
cp .env.example .env
# Edit .env with your values

# Run in development
npm run dev

# Run in production
NODE_ENV=production npm start
```

### Frontend Setup
```bash
cd frontend

# Install dependencies
npm install

# Create .env.local file
cp .env.example .env.local
# Edit .env.local with API URL

# Run in development
npm run dev

# Build for production
npm run build
npm run start
```

## 📋 File Structure

### Backend
```
backend/
├── src/
│   ├── validation/
│   │   └── schemas.js           # Zod validation schemas
│   ├── utils/
│   │   ├── logger.js            # Winston logger setup
│   │   ├── response.js          # API response utilities
│   ├── middleware/
│   │   ├── errorHandler.js      # Enhanced error handling
│   │   ├── auth.js
│   ├── routes/
│   │   └── properties.js        # Refactored with validation
│   ├── services/
│   ├── models/
│   └── storage/
├── app.js                        # Updated with new middleware
├── server.js
├── .eslintrc.json               # ESLint config
├── .prettierrc.json             # Prettier config
└── .env.example                 # Environment variables template
```

### Frontend
```
frontend/
├── lib/
│   └── api.js                   # API client and utilities
├── app/
│   └── properties/[location]/
│       └── page.js              # Refactored with mobile-first
├── components/
│   ├── FilterSidebar.js         # Mobile-optimized
│   ├── PropertyCard.js          # Mobile-first design
│   ├── PropertyModal.js
│   └── ...
├── config/
│   └── locations.config.js
├── .eslintrc.json               # ESLint config
├── .prettierrc.json             # Prettier config
└── .env.example                 # Environment variables template
```

## 🔍 Testing

### Backend Validation
```bash
# Test POST request
curl -X POST http://localhost:5000/api/properties/jp_nagar \
  -H "Content-Type: application/json" \
  -d '{"title":"Test","price":"invalid"}' \
  # Returns VALIDATION_ERROR with detailed field errors
```

### Frontend Error Handling
```javascript
try {
  await apiClient.getProperties('invalid-location');
} catch (error) {
  console.log(error.statusCode);    // 404
  console.log(error.code);          // NOT_FOUND
  console.log(error.message);       // Property not found
}
```

## 📊 Performance Considerations

1. **Image Loading**: Lazy loading on PropertyCard
2. **Filtering**: Client-side filtering reduces API calls
3. **Caching**: Image cache-control headers (24 hours)
4. **Compression**: CORS enabled for optimization
5. **Timeout**: 30-second default with exponential backoff

## 🔒 Security Checklist

- ✅ Environment variables for secrets
- ✅ Input validation with Zod
- ✅ Error messages don't leak sensitive info
- ✅ CORS configured properly
- ✅ Field-level access control
- ✅ User token validation
- ✅ Rate limiting ready for implementation

## 📈 Future Improvements

1. **Authentication**: JWT-based user authentication
2. **Database**: Migration from Telegram to proper database
3. **Search**: Full-text search capabilities
4. **Notifications**: Real-time property updates
5. **Analytics**: User behavior tracking
6. **Caching**: Redis for performance
7. **CDN**: Image delivery optimization
8. **GraphQL**: Consider GraphQL API option

## 🤝 Contributing

When making changes:
1. Follow ESLint/Prettier rules
2. Add JSDoc comments for functions
3. Update validation schemas if needed
4. Test on mobile devices
5. Update documentation

## 📚 Additional Resources

- [API Documentation](./API_DOCUMENTATION.md)
- [Zod Documentation](https://zod.dev)
- [Winston Logger Docs](https://github.com/winstonjs/winston)
- [Next.js Best Practices](https://nextjs.org)
- [Express.js Security Guide](https://expressjs.com/en/advanced/best-practice-security.html)
