/**
 * Centralized locations configuration
 * Used by both frontend and backend for location-based filtering and routing
 * Keep this file in sync across both environments
 */

export const LOCATIONS = [
  {
    id: 'jp_nagar',
    name: 'JP Nagar',
    region: 'South Bangalore',
    abbreviation: 'JPN'
  },
  {
    id: 'koramangala',
    name: 'Koramangala',
    region: 'South Bangalore',
    abbreviation: 'KOR'
  },
  {
    id: 'indiranagar',
    name: 'Indiranagar',
    region: 'East Bangalore',
    abbreviation: 'IND'
  },
  {
    id: 'whitefield',
    name: 'Whitefield',
    region: 'East Bangalore',
    abbreviation: 'WHT'
  },
  {
    id: 'marathon_innova',
    name: 'Marathon Innova',
    region: 'North Bangalore',
    abbreviation: 'MAR'
  },
  {
    id: 'salarpuria_sattva',
    name: 'Salarpuria Sattva',
    region: 'Central Bangalore',
    abbreviation: 'SAL'
  },
  {
    id: 'residency_road',
    name: 'Residency Road',
    region: 'Central Bangalore',
    abbreviation: 'RES'
  },
  {
    id: 'belmondstreet',
    name: 'Belmond Street',
    region: 'South Bangalore',
    abbreviation: 'BEL'
  }
];

export const AMENITIES = [
  'WiFi',
  'Gym',
  'Pool',
  'Parking',
  'Garden',
  'Security',
  'Lift',
  'Power Backup'
];

export const PROPERTY_TYPES = [
  { value: 'bachelor', label: '1 BHK' },
  { value: 'family', label: '2+ BHK' }
];

export const FURNISHING_OPTIONS = [
  { value: 'furnished', label: 'Furnished' },
  { value: 'semi-furnished', label: 'Semi-Furnished' },
  { value: 'unfurnished', label: 'Unfurnished' }
];

export const DEFAULT_FILTERS = {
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

export const PRICE_RANGES = {
  min: 0,
  max: 500000,
  step: 10000
};

export const DEPOSIT_RANGES = {
  min: 0,
  max: 5000000,
  step: 100000
};
