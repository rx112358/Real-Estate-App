/**
 * Centralized locations configuration
 * Used by both frontend and backend for location-based filtering and routing
 * Keep this file in sync across both environments
 */

export const LOCATIONS = [
  // --- SOUTH BANGALORE (Residential & Upscale) ---
  { id: 'jp_nagar', name: 'JP Nagar', region: 'South', abbreviation: 'JPN' },
  { id: 'jayanagar', name: 'Jayanagar', region: 'South', abbreviation: 'JAY' },
  { id: 'banashankari', name: 'Banashankari', region: 'South', abbreviation: 'BSK' },
  { id: 'basavanagudi', name: 'Basavanagudi', region: 'South', abbreviation: 'BSG' },
  { id: 'btm_layout', name: 'BTM Layout', region: 'South', abbreviation: 'BTM' },
  { id: 'padmanabhanagar', name: 'Padmanabhanagar', region: 'South', abbreviation: 'PNR' },
  { id: 'kumaraswamy_layout', name: 'Kumaraswamy Layout', region: 'South', abbreviation: 'KSL' },
  { id: 'uttarahalli', name: 'Uttarahalli', region: 'South', abbreviation: 'UTT' },
  { id: 'konanakunte', name: 'Konanakunte', region: 'South', abbreviation: 'KNK' },
  { id: 'kanakapura_road', name: 'Kanakapura Road', region: 'South', abbreviation: 'KPK' },

  // --- EAST BANGALORE (IT & High Growth) ---
  { id: 'indiranagar', name: 'Indiranagar', region: 'East', abbreviation: 'IND' },
  { id: 'whitefield', name: 'Whitefield', region: 'East', abbreviation: 'WHT' },
  { id: 'marathahalli', name: 'Marathahalli', region: 'East', abbreviation: 'MAR' },
  { id: 'sarjapur_road', name: 'Sarjapur Road', region: 'East', abbreviation: 'SAR' },
  { id: 'bellandur', name: 'Bellandur', region: 'East', abbreviation: 'BEL' },
  { id: 'brookefield', name: 'Brookefield', region: 'East', abbreviation: 'BRK' },
  { id: 'kadugodi', name: 'Kadugodi', region: 'East', abbreviation: 'KAD' },
  { id: 'varthur', name: 'Varthur', region: 'East', abbreviation: 'VAR' },
  { id: 'hoodi', name: 'Hoodi', region: 'East', abbreviation: 'HOD' },
  { id: 'mahadevapura', name: 'Mahadevapura', region: 'East', abbreviation: 'MDP' },
  { id: 'kr_puram', name: 'KR Puram', region: 'East', abbreviation: 'KRP' },
  { id: 'cv_raman_nagar', name: 'CV Raman Nagar', region: 'East', abbreviation: 'CVR' },
  { id: 'budigere', name: 'Budigere Cross', region: 'East', abbreviation: 'BDG' },

  // --- NORTH BANGALORE (Airport & New Tech) ---
  { id: 'hebbal', name: 'Hebbal', region: 'North', abbreviation: 'HEB' },
  { id: 'yelahanka', name: 'Yelahanka', region: 'North', abbreviation: 'YEL' },
  { id: 'thanisandra', name: 'Thanisandra', region: 'North', abbreviation: 'THA' },
  { id: 'hennur_road', name: 'Hennur Road', region: 'North', abbreviation: 'HEN' },
  { id: 'sahakar_nagar', name: 'Sahakar Nagar', region: 'North', abbreviation: 'SAH' },
  { id: 'rt_nagar', name: 'RT Nagar', region: 'North', abbreviation: 'RTN' },
  { id: 'devanahalli', name: 'Devanahalli', region: 'North', abbreviation: 'DEV' },
  { id: 'jakkur', name: 'Jakkur', region: 'North', abbreviation: 'JKR' },
  { id: 'kalyan_nagar', name: 'Kalyan Nagar', region: 'North', abbreviation: 'KLN' },
  { id: 'kammanahalli', name: 'Kammanahalli', region: 'North', abbreviation: 'KAM' },
  { id: 'hbr_layout', name: 'HBR Layout', region: 'North', abbreviation: 'HBR' },
  { id: 'bagalur', name: 'Bagalur', region: 'North', abbreviation: 'BGL' },

  // --- SOUTHEAST (Tech Corridors) ---
  { id: 'koramangala', name: 'Koramangala', region: 'South East', abbreviation: 'KOR' },
  { id: 'hsr_layout', name: 'HSR Layout', region: 'South East', abbreviation: 'HSR' },
  { id: 'electronic_city', name: 'Electronic City', region: 'South East', abbreviation: 'ECY' },
  { id: 'bommanahalli', name: 'Bommanahalli', region: 'South East', abbreviation: 'BMH' },
  { id: 'madiwala', name: 'Madiwala', region: 'South East', abbreviation: 'MDW' },
  { id: 'akas_road', name: 'Akshaya Nagar', region: 'South East', abbreviation: 'AKN' },

  // --- WEST BANGALORE (Industrial & Mature) ---
  { id: 'rajajinagar', name: 'Rajajinagar', region: 'West', abbreviation: 'RAJ' },
  { id: 'vijayanagar', name: 'Vijayanagar', region: 'West', abbreviation: 'VIJ' },
  { id: 'malleshwaram', name: 'Malleshwaram', region: 'West', abbreviation: 'MAL' },
  { id: 'yeshwanthpur', name: 'Yeshwanthpur', region: 'West', abbreviation: 'YES' },
  { id: 'nagarbhavi', name: 'Nagarbhavi', region: 'West', abbreviation: 'NBV' },
  { id: 'kengeri', name: 'Kengeri', region: 'West', abbreviation: 'KEN' },
  { id: 'rr_nagar', name: 'RR Nagar', region: 'West', abbreviation: 'RRN' },
  { id: 'peenya', name: 'Peenya', region: 'West', abbreviation: 'PNY' },
  { id: 'magadi_road', name: 'Magadi Road', region: 'West', abbreviation: 'MAG' },

  // --- Central Bangalore (The Core & Cantonment) ---
  { id: 'mg_road', name: 'MG Road Area', region: 'Central', abbreviation: 'MGR' },
  { id: 'lavelle_road', name: 'Lavelle Road', region: 'Central', abbreviation: 'LAV' },
  { id: 'cunningham_road', name: 'Cunningham Road', region: 'Central', abbreviation: 'CNR' },
  { id: 'vasanth_nagar', name: 'Vasanth Nagar', region: 'Central', abbreviation: 'VAS' },
  { id: 'frazer_town', name: 'Frazer Town', region: 'Central', abbreviation: 'FRA' },
  { id: 'cooke_town', name: 'Cooke Town', region: 'Central', abbreviation: 'CKT' },
  { id: 'cox_town', name: 'Cox Town', region: 'Central', abbreviation: 'CXT' },
  { id: 'richmond_town', name: 'Richmond Town', region: 'Central', abbreviation: 'RTW' },
  { id: 'langford_town', name: 'Langford Town', region: 'Central', abbreviation: 'LGT' },
  { id: 'austin_town', name: 'Austin Town', region: 'Central', abbreviation: 'AUT' },
  { id: 'shanthi_nagar', name: 'Shanthi Nagar', region: 'Central', abbreviation: 'SHN' },
  { id: 'ulsoor', name: 'Ulsoor', region: 'Central', abbreviation: 'ULS' },
  { id: 'shivajinagar', name: 'Shivajinagar', region: 'Central', abbreviation: 'SHV' },
  { id: 'benson_town', name: 'Benson Town', region: 'Central', abbreviation: 'BNT' },
  { id: 'richards_town', name: 'Richards Town', region: 'Central', abbreviation: 'RHT' },
  { id: 'commercial_street', name: 'Commercial Street Area', region: 'Central', abbreviation: 'CST' },
  { id: 'seshadripuram', name: 'Seshadripuram', region: 'Central', abbreviation: 'SSP' },
  { id: 'high_grounds', name: 'High Grounds', region: 'Central', abbreviation: 'HGD' },
  
  // --- Central Bangalore (Pete & Commercial Core) ---
  { id: 'chickpet', name: 'Chickpet', region: 'Central', abbreviation: 'CPT' },
  { id: 'chamrajpet', name: 'Chamrajpet', region: 'Central', abbreviation: 'CMP' },
  { id: 'kalasipalyam', name: 'Kalasipalyam', region: 'Central', abbreviation: 'KLY' },
  { id: 'gandhinagar', name: 'Gandhinagar', region: 'Central', abbreviation: 'GDR' },
  { id: 'binny_fields', name: 'Binnyfields / Binnypet', region: 'Central', abbreviation: 'BNP' }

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
