'use client';

import React, { useCallback, useState } from 'react';
import { AMENITIES, DEFAULT_FILTERS, FURNISHING_OPTIONS, PROPERTY_TYPES } from '@/config/locations.config';
import LocationDropdown from '@/components/LocationDropdown';

/**
 * FilterSidebar Component
 * Mobile-first responsive filter panel.
 *
 * Features:
 * - Location selector with dropdown (auto-suggest)
 * - Price, distance, deposit ranges
 * - Property type, furnishing, amenities filters
 * - Mobile bottom sheet, desktop sidebar
 */
export default function FilterSidebar({ onFilterChange }) {
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [isOpen, setIsOpen] = useState(false);
  const [isExpanded, setIsExpanded] = useState({
    location: false,
    price: true,
    rooms: false,
    furnishing: false,
    type: false,
    deposit: false,
    amenities: false,
    distance: false
  });

  /** Handle location selection */
  const handleLocationChange = useCallback((locationId) => {
    const updatedFilters = { ...filters, location: locationId };
    setFilters(updatedFilters);
    onFilterChange(updatedFilters);
  }, [filters, onFilterChange]);

  /** Handle all numeric inputs and range sliders */
  const handleNumericChange = useCallback((e) => {
    const { name, value } = e.target;
    const numericValue = parseInt(value) || 0;
    const updatedFilters = { ...filters, [name]: numericValue };
    setFilters(updatedFilters);
    onFilterChange(updatedFilters);
  }, [filters, onFilterChange]);

  /** Handle select / radio changes */
  const handleSelectChange = useCallback((e) => {
    const { name, value } = e.target;
    const updatedFilters = { ...filters, [name]: value };
    setFilters(updatedFilters);
    onFilterChange(updatedFilters);
  }, [filters, onFilterChange]);

  /** Toggle amenity checkbox */
  const handleCheckboxChange = useCallback((amenity) => {
    const updatedAmenities = filters.amenities.includes(amenity)
      ? filters.amenities.filter((a) => a !== amenity)
      : [...filters.amenities, amenity];
    const updatedFilters = { ...filters, amenities: updatedAmenities };
    setFilters(updatedFilters);
    onFilterChange(updatedFilters);
  }, [filters, onFilterChange]);

  const resetFilters = useCallback(() => {
    setFilters(DEFAULT_FILTERS);
    onFilterChange(DEFAULT_FILTERS);
  }, [onFilterChange]);

  const toggleSection = useCallback((section) => {
    setIsExpanded((prev) => ({ ...prev, [section]: !prev[section] }));
  }, []);

  const closeFilters = useCallback(() => setIsOpen(false), []);

  /** Collapsible section wrapper — shared between desktop and mobile */
  const FilterSection = ({ title, sectionKey, children }) => (
    <div className="border-b border-gray-200 last:border-b-0">
      <button
        onClick={() => toggleSection(sectionKey)}
        className="w-full flex items-center justify-between py-4 px-0 hover:text-blue-600 transition-colors group"
        aria-expanded={isExpanded[sectionKey]}
      >
        <h3 className="text-sm font-semibold text-gray-900 group-hover:text-blue-600">
          {title}
        </h3>
        <svg
          className={`w-4 h-4 text-gray-500 transition-transform ${isExpanded[sectionKey] ? 'rotate-180' : ''}`}
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>
      {isExpanded[sectionKey] && (
        <div className="pb-4 px-0 space-y-3">{children}</div>
      )}
    </div>
  );

  /**
   * Shared filter fields — single source of truth used by both
   * the desktop sidebar and the mobile bottom sheet.
   */
  const FilterContent = () => (
    <div className="space-y-0">
      {/* Location - Dropdown with autocomplete */}
      <FilterSection title="Location" sectionKey="location">
        <LocationDropdown
          value={filters.location}
          onChange={handleLocationChange}
          placeholder="Select location..."
        />
      </FilterSection>

      {/* Price Range */}
      <FilterSection title="Price Range" sectionKey="price">
        <div className="space-y-4">
          <div>
            <label className="text-xs font-medium text-gray-600 block mb-2">
              Min: ₹{filters.minPrice.toLocaleString('en-IN')}
            </label>
            <input
              type="range"
              name="minPrice"
              min="0" max="500000" step="10000"
              value={filters.minPrice}
              onChange={handleNumericChange}
              className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
            />
          </div>
          <div>
            <label className="text-xs font-medium text-gray-600 block mb-2">
              Max: ₹{filters.maxPrice.toLocaleString('en-IN')}
            </label>
            <input
              type="range"
              name="maxPrice"
              min="0" max="500000" step="10000"
              value={filters.maxPrice}
              onChange={handleNumericChange}
              className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
            />
          </div>
        </div>
      </FilterSection>

      {/* Distance — FIX: wired to handleNumericChange (was incorrectly wired before) */}
      <FilterSection title="Distance" sectionKey="distance">
        <div className="space-y-3">
          <label className="text-xs font-medium text-gray-600 block">
            Up to {filters.maxDistance} km
          </label>
          <input
            type="range"
            name="maxDistance"
            min="0" max="50" step="1"
            value={filters.maxDistance}
            onChange={handleNumericChange}
            className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
          />
        </div>
      </FilterSection>

      {/* Property Type */}
      <FilterSection title="Property Type" sectionKey="type">
        <div className="space-y-2">
          {PROPERTY_TYPES.map((type) => (
            <label key={type.value} className="flex items-center cursor-pointer group">
              <input
                type="radio"
                name="propertyType"
                value={type.value}
                checked={filters.propertyType === type.value}
                onChange={handleSelectChange}
                className="mr-3 cursor-pointer accent-blue-600"
              />
              <span className="text-sm text-gray-700 group-hover:text-blue-600">
                {type.label}
              </span>
            </label>
          ))}
        </div>
      </FilterSection>

      {/* Furnishing */}
      <FilterSection title="Furnishing" sectionKey="furnishing">
        <select
          name="furnishing"
          value={filters.furnishing}
          onChange={handleSelectChange}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
        >
          <option value="all">Any</option>
          {FURNISHING_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </FilterSection>

      {/* Security Deposit */}
      <FilterSection title="Security Deposit" sectionKey="deposit">
        <div className="space-y-4">
          <div>
            <label className="text-xs font-medium text-gray-600 block mb-2">
              Min: ₹{filters.minDeposit.toLocaleString('en-IN')}
            </label>
            <input
              type="range"
              name="minDeposit"
              min="0" max="500000" step="10000"
              value={filters.minDeposit}
              onChange={handleNumericChange}
              className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
            />
          </div>
          <div>
            <label className="text-xs font-medium text-gray-600 block mb-2">
              Max: ₹{filters.maxDeposit.toLocaleString('en-IN')}
            </label>
            <input
              type="range"
              name="maxDeposit"
              min="0" max="500000" step="10000"
              value={filters.maxDeposit}
              onChange={handleNumericChange}
              className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
            />
          </div>
        </div>
      </FilterSection>

      {/* Amenities */}
      <FilterSection title="Amenities" sectionKey="amenities">
        <div className="space-y-2">
          {AMENITIES.map((amenity) => (
            <label key={amenity} className="flex items-center cursor-pointer group">
              <input
                type="checkbox"
                checked={filters.amenities.includes(amenity)}
                onChange={() => handleCheckboxChange(amenity)}
                className="mr-3 cursor-pointer accent-blue-600"
              />
              <span className="text-sm text-gray-700 group-hover:text-blue-600">
                {amenity}
              </span>
            </label>
          ))}
        </div>
      </FilterSection>
    </div>
  );

  return (
    <>
      {/* ── Desktop sidebar (lg+) ───────────────────────────── */}
      <div className="hidden lg:block">
        <div className="bg-white sticky top-20 h-fit rounded-lg border border-gray-200 p-6 shadow-sm">
          <div className="pb-6 border-b border-gray-200 mb-6">
            <h2 className="text-lg font-bold text-gray-900">Filter</h2>
            <p className="text-xs text-gray-500 mt-1">Refine your search</p>
          </div>

          <FilterContent />

          <button
            onClick={resetFilters}
            className="w-full px-4 py-2 mt-6 text-sm font-medium text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
          >
            Reset Filters
          </button>
        </div>
      </div>

      {/* ── Mobile filter button (< lg) ─────────────────────── */}
      <button
        onClick={() => setIsOpen(true)}
        className="lg:hidden fixed bottom-6 right-6 z-40 flex items-center gap-2 px-4 py-3 bg-blue-600 text-white rounded-full shadow-lg hover:bg-blue-700 transition-colors"
      >
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
            d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z"
          />
        </svg>
        Filter
      </button>

      {/* ── Mobile bottom sheet ─────────────────────────────── */}
      {isOpen && (
        <>
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
            onClick={closeFilters}
          />

          {/* Sheet */}
          <div className="fixed bottom-0 left-0 right-0 z-50 bg-white rounded-t-2xl shadow-lg max-h-[85vh] overflow-y-auto lg:hidden">
            {/* Header */}
            <div className="sticky top-0 bg-white border-b border-gray-200 px-4 py-4 flex items-center justify-between rounded-t-2xl">
              <h2 className="text-lg font-bold text-gray-900">Filters</h2>
              <button
                onClick={closeFilters}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                aria-label="Close filters"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* Content */}
            <div className="px-4 py-6 pb-20">
              <FilterContent />

              {/* Actions */}
              <div className="space-y-3 pt-6">
                <button
                  onClick={closeFilters}
                  className="w-full px-4 py-3 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition-colors"
                >
                  Apply Filters
                </button>
                <button
                  onClick={resetFilters}
                  className="w-full px-4 py-3 text-gray-700 border border-gray-300 font-medium rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Reset Filters
                </button>
              </div>
            </div>
          </div>
        </>
      )}
    </>
  );
}