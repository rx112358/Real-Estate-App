/**
 * Owner Model
 * Represents a property owner/manager
 */
export class Owner {
  constructor(data) {
    this.id = data.id || null;
    this.name = data.name;
    this.phone = data.phone;
    this.email = data.email;
    this.notes = data.notes || '';
    this.created_at = data.created_at || new Date().toISOString();
    this.updated_at = data.updated_at || new Date().toISOString();
  }

  toJSON() {
    return {
      id: this.id,
      name: this.name,
      phone: this.phone,
      email: this.email,
      notes: this.notes,
      created_at: this.created_at,
      updated_at: this.updated_at
    };
  }

  static fromJSON(json) {
    return new Owner(json);
  }
}
