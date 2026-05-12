# Shared Configuration Guide

This file contains centralized configuration for locations and filters, accessible to both frontend and backend.

## 📍 LOCATIONS

All supported locations in the real-estate app:

```javascript
{
  id: 'jp_nagar',                    // URL parameter (lowercase, underscore-separated)
  name: 'JP Nagar',                  // Display name (title case)
  region: 'South Bangalore',         // Region for grouping
  abbreviation: 'JPN'                // 3-letter code for UI badges
}
```

### Usage

```javascript
import { LOCATIONS } from '@/shared/locations.config';

// Get all locations
LOCATIONS.forEach(location => {
  console.log(location.name);
});

// Find by ID
const location = LOCATIONS.find(l => l.id === 'jp_nagar');

// Filter by region
const southBangalore = LOCATIONS.filter(l => l.region === 'South Bangalore');
```

### Adding a New Location

1. **Edit `shared/locations.config.js`**:
   ```javascript
   LOCATIONS.push({
     id: 'new_location',
     name: 'New Location',
     region: 'Region Name',
     abbreviation: 'NL'
   });
   ```

2. **Backend**: Add Telegram channel to `backend/config/telegram.js`:
   ```javascript
   channels: {
     realestatebot_new_location: "-1003784974380"
   }
   ```

3. **Frontend**: Automatically picks up the new location
   - LocationSelector will show it
   - Filters will work for it
   - API calls will route correctly

---

## 🎨 AMENITIES

List of available amenities in properties:

```javascript
const AMENITIES = [
  'WiFi',
  'Gym', 
  'Pool',
  'Parking',
  'Garden',
  'Security',
  'Lift',
  'Power Backup'
];
```

### Usage

```javascript
import { AMENITIES } from '@/shared/locations.config';

// Display amenity checkboxes
AMENITIES.forEach(amenity => {
  console.log(amenity);
});

// Filter properties by amenity
const withGym = properties.filter(p => 
  p.amenities.includes('Gym')
);
```

---

## 🏠 PROPERTY TYPES

Types of properties (Bachelor/Family):

```javascript
const PROPERTY_TYPES = [
  { value: 'bachelor', label: '1 BHK' },
  { value: 'family', label: '2+ BHK' }
];
```

### Usage

```javascript
import { PROPERTY_TYPES } from '@/shared/locations.config';

// Render property type options
PROPERTY_TYPES.map(type => (
  <option value={type.value}>{type.label}</option>
));

// Filter by property type
const familyProperties = properties.filter(p => 
  p.propertyType === 'family'
);
```

---

## 🏗️ FURNISHING OPTIONS

Furnishing status of properties:

```javascript
const FURNISHING_OPTIONS = [
  { value: 'furnished', label: 'Furnished' },
  { value: 'semi-furnished', label: 'Semi-Furnished' },
  { value: 'unfurnished', label: 'Unfurnished' }
];
```

### Usage

```javascript
import { FURNISHING_OPTIONS } from '@/shared/locations.config';

// Display furnishing selector
FURNISHING_OPTIONS.map(option => (
  <label>
    <input type="radio" value={option.value} />
    {option.label}
  </label>
));
```

---

## 🎯 DEFAULT FILTERS

Default filter values when page loads:

```javascript
const DEFAULT_FILTERS = {
  minPrice: 0,
  maxPrice: 500000,
  maxDistance: 50,
  furnishing: '',
  propertyType: '',
  rooms: '',
  gatedSociety: '',
  minDeposit: 0,
  maxDeposit: 5000000,
  amenities: []
};
```

### Usage

```javascript
import { DEFAULT_FILTERS } from '@/shared/locations.config';

// Initialize filters
const [filters, setFilters] = useState(DEFAULT_FILTERS);

// Reset filters
function resetFilters() {
  setFilters(DEFAULT_FILTERS);
}
```

---

## 💰 PRICE RANGES

Min/max values and step sizes for price sliders:

```javascript
const PRICE_RANGES = {
  min: 0,
  max: 500000,
  step: 10000
};

const DEPOSIT_RANGES = {
  min: 0,
  max: 5000000,
  step: 100000
};
```

### Usage

```javascript
import { PRICE_RANGES, DEPOSIT_RANGES } from '@/shared/locations.config';

// Render price slider
<input 
  type="range"
  min={PRICE_RANGES.min}
  max={PRICE_RANGES.max}
  step={PRICE_RANGES.step}
/>

// Format currency display
const formatted = price.toLocaleString('en-IN');  // ₹1,00,000
```

---

## 🔧 BACKEND USAGE

### Validating Locations

```javascript
import { LOCATIONS } from '@/shared/locations.config';

function isValidLocation(locationId) {
  return LOCATIONS.some(l => l.id === locationId);
}

// Use in route
app.get('/api/properties/:location', (req, res) => {
  if (!isValidLocation(req.params.location)) {
    return res.status(404).json({ error: 'Location not found' });
  }
  // Process request
});
```

### Filtering Properties

```javascript
import { PROPERTY_TYPES, FURNISHING_OPTIONS } from '@/shared/locations.config';

function filterProperties(properties, filters) {
  return properties.filter(p => {
    if (filters.propertyType && p.propertyType !== filters.propertyType) return false;
    if (filters.furnishing && p.furnishing !== filters.furnishing) return false;
    if (filters.minPrice && p.price < filters.minPrice) return false;
    if (filters.maxPrice && p.price > filters.maxPrice) return false;
    return true;
  });
}
```

---

## 🌐 FRONTEND USAGE

### Location Selector Component

```javascript
import { LOCATIONS } from '@/shared/locations.config';
import LocationSelector from '@/components/LocationSelector';

// Use in page
<LocationSelector currentLocation={location} />

// Returns grid of all locations
// Highlights current location
// Shows location name and region
```

### Filter Sidebar

```javascript
import FilterSidebar from '@/components/FilterSidebar';

// Use in page
<FilterSidebar onFilterChange={handleFilterChange} />

// Automatically uses config for:
// - Amenities checkboxes
// - Property type radio
// - Furnishing radio
// - Price/deposit ranges
```

---

## 📋 EXAMPLE: Creating Location-Based Features

### 1. Get all locations by region

```javascript
import { LOCATIONS } from '@/shared/locations.config';

function getLocationsByRegion(region) {
  return LOCATIONS.filter(l => l.region === region);
}

const southBangalore = getLocationsByRegion('South Bangalore');
```

### 2. Format location display

```javascript
function formatLocationName(locationId) {
  const location = LOCATIONS.find(l => l.id === locationId);
  return location ? location.name : 'Unknown';
}
```

### 3. Build location links

```javascript
import Link from 'next/link';

function LocationLinks() {
  return (
    <div>
      {LOCATIONS.map(location => (
        <Link key={location.id} href={`/properties/${location.id}`}>
          {location.name}
        </Link>
      ))}
    </div>
  );
}
```

---

## ⚙️ MODIFYING CONFIGURATION

### Changing Price Limits

```javascript
// In locations.config.js
const DEFAULT_FILTERS = {
  minPrice: 10000,      // ← Changed from 0
  maxPrice: 1000000,    // ← Changed from 500000
  // ...
};

const PRICE_RANGES = {
  min: 10000,
  max: 1000000,
  step: 20000
};
```

### Adding New Amenity

```javascript
// In locations.config.js
export const AMENITIES = [
  // ... existing amenities
  'AC',               // ← New
  'Hot Water',        // ← New
];
```

### Adding New Property Type

```javascript
// In locations.config.js
export const PROPERTY_TYPES = [
  { value: 'bachelor', label: '1 BHK' },
  { value: 'family', label: '2+ BHK' },
  { value: 'studio', label: 'Studio' },   // ← New
];
```

---

## 🚀 Best Practices

1. **Always import from config**: Never hardcode values
   ```javascript
   // ✅ Good
   import { LOCATIONS } from '@/shared/locations.config';
   
   // ❌ Bad
   const locations = ['jp_nagar', 'koramangala', ...];
   ```

2. **Use config for validation**: Check against source of truth
   ```javascript
   // ✅ Good
   const isValid = LOCATIONS.some(l => l.id === userInput);
   
   // ❌ Bad
   const isValid = userInput.includes('_');
   ```

3. **Keep config in sync**: Update everywhere a value appears
   ```javascript
   // If changing AMENITIES, update:
   // - FilterSidebar component
   // - Property model validation
   // - Database schema
   ```

4. **Type safety**: Consider adding JSDoc comments
   ```javascript
   /**
    * @typedef {Object} Location
    * @property {string} id - URL parameter
    * @property {string} name - Display name
    * @property {string} region - Region grouping
    * @property {string} abbreviation - 3-letter code
    */
   ```

---

## 📞 Support

For configuration questions:
- Frontend: Check FilterSidebar.js and LocationSelector.js
- Backend: Check property routes and services
- Shared: Everything is in locations.config.js

