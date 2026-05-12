/**
 * Property Model
 * Represents a real estate property/home listing
 * Includes type safety, null checks, field locking, and admin notes
 */
export class Property {
  constructor(data = {}) {
    // Validate input
    if (data === null || typeof data !== 'object') {
      throw new Error('Property data must be a valid object');
    }

    this.id = data.id || null;
    this.title = String(data.title || '').trim();
    this.location = String(data.location || '').trim();
    this.price = Number(data.price) || 0;
    this.distance = data.distance !== undefined && data.distance !== null ? Number(data.distance) : null;
    this.furnishing = String(data.furnishing || '').trim();
    this.propertyType = String(data.propertyType || '').trim();
    this.rooms = String(data.rooms || '').trim();
    this.gatedSociety = data.gatedSociety === true || data.gatedSociety === 'true';
    this.amenities = Array.isArray(data.amenities) ? data.amenities : [];
    this.securityDeposit = Number(data.securityDeposit) || 0;
    this.description = String(data.description || '').trim();
    this.owner_id = data.owner_id || null;
    this.pictures = Array.isArray(data.pictures) ? data.pictures : [];
    
    // Admin-only notes (visible only to admins)
    this.notes = String(data.notes || '').trim();
    
    // Field-level access control
    // Only description can be locked (hidden from non-admins)
    this.lockedFields = data.lockedFields || {
      description: false,
    };
    
    // User tokens that have access to this property's locked fields
    this.userTokens = data.userTokens || [];
    
    this.created_at = data.created_at || new Date().toISOString();
    this.updated_at = data.updated_at || new Date().toISOString();
  }

  toJSON() {
    return {
      id: this.id,
      title: this.title,
      location: this.location,
      price: this.price,
      distance: this.distance,
      furnishing: this.furnishing,
      propertyType: this.propertyType,
      rooms: this.rooms,
      gatedSociety: this.gatedSociety,
      amenities: this.amenities,
      securityDeposit: this.securityDeposit,
      description: this.description,
      notes: this.notes,
      owner_id: this.owner_id,
      pictures: this.pictures,
      lockedFields: this.lockedFields,
      userTokens: this.userTokens,
      created_at: this.created_at,
      updated_at: this.updated_at
    };
  }

  static fromJSON(json) {
    return new Property(json);
  }

  /**
   * Determine which fields are visible to a user
   * @param {string|null} userToken - User's token or null for guest
   * @param {boolean} isAdmin - Whether the user is an admin
   * @returns {object} Filtered property data based on access level
   */
  getVisibleFields(userToken = null, isAdmin = false) {
    const visible = { ...this.toJSON() };
    
    // Admins see everything including notes and locked status
    if (isAdmin) {
      return visible;
    }
    
    // Non-admins don't see notes
    visible.notes = null;
    
    // If user has the required token, show all regular fields but not notes
    if (userToken && this.userTokens.includes(userToken)) {
      return visible;
    }
    
    // Otherwise, hide locked fields
    Object.keys(this.lockedFields).forEach(field => {
      if (this.lockedFields[field]) {
        visible[field] = null; // or 'LOCKED' string
      }
    });
    
    return visible;
  }
}
