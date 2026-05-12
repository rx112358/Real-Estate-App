/**
 * Centralized locations configuration
 * Used by frontend for location-based filtering and routing
 * Keep this file in sync with backend/config/locations.config.js
 */

export const LOCATIONS = [
  // --- South Bangalore ---
  { id: 'jp_nagar', name: 'JP Nagar', region: 'South Bangalore', abbreviation: 'JPN' },
  { id: 'koramangala', name: 'Koramangala', region: 'South Bangalore', abbreviation: 'KOR' },
  { id: 'jayanagar', name: 'Jayanagar', region: 'South Bangalore', abbreviation: 'JAY' },
  { id: 'hsr_layout', name: 'HSR Layout', region: 'South Bangalore', abbreviation: 'HSR' },
  { id: 'bannerghatta_road', name: 'Bannerghatta Road', region: 'South Bangalore', abbreviation: 'BGT' },
  { id: 'electronic_city', name: 'Electronic City', region: 'South Bangalore', abbreviation: 'ECY' },
  { id: 'banashankari', name: 'Banashankari', region: 'South Bangalore', abbreviation: 'BSK' },
  { id: 'btm_layout', name: 'BTM Layout', region: 'South Bangalore', abbreviation: 'BTM' },
  { id: 'kanakapura_road', name: 'Kanakapura Road', region: 'South Bangalore', abbreviation: 'KPK' },

  // --- East Bangalore (IT Corridor) ---
  { id: 'indiranagar', name: 'Indiranagar', region: 'East Bangalore', abbreviation: 'IND' },
  { id: 'whitefield', name: 'Whitefield', region: 'East Bangalore', abbreviation: 'WHT' },
  { id: 'marathahalli', name: 'Marathahalli', region: 'East Bangalore', abbreviation: 'MAR' },
  { id: 'sarjapur_road', name: 'Sarjapur Road', region: 'East Bangalore', abbreviation: 'SAR' },
  { id: 'bellandur', name: 'Bellandur', region: 'East Bangalore', abbreviation: 'BEL' },
  { id: 'brookefield', name: 'Brookefield', region: 'East Bangalore', abbreviation: 'BRK' },
  { id: 'cv_raman_nagar', name: 'CV Raman Nagar', region: 'East Bangalore', abbreviation: 'CVR' },
  { id: 'hoodi', name: 'Hoodi', region: 'East Bangalore', abbreviation: 'HOD' },

  // --- North Bangalore (Growth Corridor) ---
  { id: 'hebbal', name: 'Hebbal', region: 'North Bangalore', abbreviation: 'HEB' },
  { id: 'yelahanka', name: 'Yelahanka', region: 'North Bangalore', abbreviation: 'YEL' },
  { id: 'manyata_tech_park', name: 'Manyata Tech Park Area', region: 'North Bangalore', abbreviation: 'MTP' },
  { id: 'thanisandra', name: 'Thanisandra', region: 'North Bangalore', abbreviation: 'THA' },
  { id: 'hennur', name: 'Hennur Road', region: 'North Bangalore', abbreviation: 'HEN' },
  { id: 'sahakar_nagar', name: 'Sahakar Nagar', region: 'North Bangalore', abbreviation: 'SAH' },
  { id: 'rt_nagar', name: 'RT Nagar', region: 'North Bangalore', abbreviation: 'RTN' },
  { id: 'devanahalli', name: 'Devanahalli', region: 'North Bangalore', abbreviation: 'DEV' },

  // --- West Bangalore ---
  { id: 'rajajinagar', name: 'Rajajinagar', region: 'West Bangalore', abbreviation: 'RAJ' },
  { id: 'malleshwaram', name: 'Malleshwaram', region: 'West Bangalore', abbreviation: 'MAL' },
  { id: 'vijayanagar', name: 'Vijayanagar', region: 'West Bangalore', abbreviation: 'VIJ' },
  { id: 'yeshwanthpur', name: 'Yeshwanthpur', region: 'West Bangalore', abbreviation: 'YES' },
  { id: 'nagarbhavi', name: 'Nagarbhavi', region: 'West Bangalore', abbreviation: 'NBV' },
  { id: 'kengeri', name: 'Kengeri', region: 'West Bangalore', abbreviation: 'KEN' },

  // --- Central Bangalore (Premium) ---
  { id: 'mg_road', name: 'MG Road Area', region: 'Central Bangalore', abbreviation: 'MGR' },
  { id: 'lavelle_road', name: 'Lavelle Road', region: 'Central Bangalore', abbreviation: 'LAV' },
  { id: 'residency_road', name: 'Residency Road', region: 'Central Bangalore', abbreviation: 'RES' },
  { id: 'frazer_town', name: 'Frazer Town', region: 'Central Bangalore', abbreviation: 'FRA' },
  { id: 'vasanth_nagar', name: 'Vasanth Nagar', region: 'Central Bangalore', abbreviation: 'VAS' },
  { id: 'richmond_town', name: 'Richmond Town', region: 'Central Bangalore', abbreviation: 'RTW' },
  { id: 'ulsoor', name: 'Ulsoor', region: 'Central Bangalore', abbreviation: 'ULS' }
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
