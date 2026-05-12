'use client';

import React, { useCallback, useState } from 'react';
import BottomSheet from './BottomSheet';
import { AMENITIES, DEFAULT_FILTERS, FURNISHING_OPTIONS } from '@/config/locations.config';

/**
 * FilterBottomSheet Component
 * Mobile-first filter interface as bottom sheet (mobile) / centered modal (desktop)
 *
 * FIX: FURNISHING_OPTIONS are objects { value, label } — not plain strings.
 * Replaced option.charAt(0)... with option.label, keyed/valued by option.value.
 * Added toggle-off behavior: clicking an active pill deselects it.
 */
export default function FilterBottomSheet({ isOpen, onClose, onFilterChange, activeFilterCount = 0 }) {
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [expandedSections, setExpandedSections] = useState({
    price: true,
    rooms: false,
    furnishing: false,
    deposit: false,
    amenities: false,
    distance: false
  });

  const handlePriceChange = useCallback((field, value) => {
    const numValue = parseInt(value) || 0;
    const updated = { ...filters, [field]: numValue };
    setFilters(updated);
    onFilterChange(updated);
  }, [filters, onFilterChange]);

  const handleSelectChange = useCallback((field, value) => {
    const updated = { ...filters, [field]: value };
    setFilters(updated);
    onFilterChange(updated);
  }, [filters, onFilterChange]);

  const handleAmenityToggle = useCallback((amenity) => {
    const amenities = filters.amenities.includes(amenity)
      ? filters.amenities.filter(a => a !== amenity)
      : [...filters.amenities, amenity];
    const updated = { ...filters, amenities };
    setFilters(updated);
    onFilterChange(updated);
  }, [filters, onFilterChange]);

  const resetFilters = useCallback(() => {
    setFilters(DEFAULT_FILTERS);
    onFilterChange(DEFAULT_FILTERS);
  }, [onFilterChange]);

  const toggleSection = useCallback((section) => {
    setExpandedSections(prev => ({ ...prev, [section]: !prev[section] }));
  }, []);

  const SectionHeader = ({ label, sectionKey }) => (
    <button
      onClick={() => toggleSection(sectionKey)}
      className="w-full flex items-center justify-between py-2 transition-colors"
    >
      <h3 className="text-sm font-semibold text-neutral-950">{label}</h3>
      <svg
        className={`w-4 h-4 text-slate-400 transition-transform ${expandedSections[sectionKey] ? 'rotate-180' : ''}`}
        fill="none" stroke="currentColor" viewBox="0 0 24 24"
      >
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
      </svg>
    </button>
  );

  return (
    <BottomSheet
      isOpen={isOpen}
      onClose={onClose}
      title="Filters"
      isDesktopModal={true}
    >
      <div className="space-y-1">

        {/* ── Price Range ───────────────────────────────────── */}
        <div className="pb-4">
          <SectionHeader label="Price Range" sectionKey="price" />
          {expandedSections.price && (
            <div className="mt-3 space-y-3">
              <div>
                <label className="text-xs text-slate-500 mb-1 block">Min Price</label>
                <input
                  type="number"
                  value={filters.minPrice || ''}
                  onChange={(e) => handlePriceChange('minPrice', e.target.value)}
                  placeholder="₹ Min"
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-neutral-950"
                />
              </div>
              <div>
                <label className="text-xs text-slate-500 mb-1 block">Max Price</label>
                <input
                  type="number"
                  value={filters.maxPrice || ''}
                  onChange={(e) => handlePriceChange('maxPrice', e.target.value)}
                  placeholder="₹ Max"
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-neutral-950"
                />
              </div>
            </div>
          )}
        </div>

        {/* ── Rooms ─────────────────────────────────────────── */}
        <div className="border-t border-slate-100 py-4">
          <SectionHeader label="Rooms (BHK)" sectionKey="rooms" />
          {expandedSections.rooms && (
            <div className="mt-3 flex flex-wrap gap-2">
              {['1', '2', '3', '4', '5+'].map(room => {
                const val = room === '5+' ? 5 : parseInt(room);
                const isActive = filters.minRooms === val;
                return (
                  <button
                    key={room}
                    onClick={() => handleSelectChange('minRooms', isActive ? '' : val)}
                    className={`px-4 py-2 rounded-full text-sm font-medium transition-colors min-h-[44px] ${
                      isActive
                        ? 'bg-neutral-950 text-white'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    {room}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* ── Furnishing ────────────────────────────────────── */}
        {/* FIX: option is { value, label } — use option.value and option.label */}
        <div className="border-t border-slate-100 py-4">
          <SectionHeader label="Furnishing" sectionKey="furnishing" />
          {expandedSections.furnishing && (
            <div className="mt-3 flex flex-wrap gap-2">
              {FURNISHING_OPTIONS.map(option => {
                const isActive = filters.furnishing === option.value;
                return (
                  <button
                    key={option.value}
                    onClick={() => handleSelectChange('furnishing', isActive ? '' : option.value)}
                    className={`px-4 py-2 rounded-full text-sm font-medium transition-colors min-h-[44px] ${
                      isActive
                        ? 'bg-neutral-950 text-white'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    {option.label}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* ── Max Distance ──────────────────────────────────── */}
        <div className="border-t border-slate-100 py-4">
          <SectionHeader label="Max Distance" sectionKey="distance" />
          {expandedSections.distance && (
            <div className="mt-3 space-y-2">
              <label className="text-xs text-slate-500 block">
                Up to {filters.maxDistance || 0} km
              </label>
              <input
                type="range"
                min="0" max="50" step="1"
                value={filters.maxDistance || 0}
                onChange={(e) => handlePriceChange('maxDistance', e.target.value)}
                className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-neutral-950"
              />
            </div>
          )}
        </div>

        {/* ── Security Deposit ──────────────────────────────── */}
        <div className="border-t border-slate-100 py-4">
          <SectionHeader label="Security Deposit" sectionKey="deposit" />
          {expandedSections.deposit && (
            <div className="mt-3 space-y-3">
              <div>
                <label className="text-xs text-slate-500 mb-1 block">Min Deposit</label>
                <input
                  type="number"
                  value={filters.minDeposit || ''}
                  onChange={(e) => handlePriceChange('minDeposit', e.target.value)}
                  placeholder="₹ Min"
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-neutral-950"
                />
              </div>
              <div>
                <label className="text-xs text-slate-500 mb-1 block">Max Deposit</label>
                <input
                  type="number"
                  value={filters.maxDeposit || ''}
                  onChange={(e) => handlePriceChange('maxDeposit', e.target.value)}
                  placeholder="₹ Max"
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-neutral-950"
                />
              </div>
            </div>
          )}
        </div>

        {/* ── Amenities ─────────────────────────────────────── */}
        <div className="border-t border-slate-100 py-4">
          <SectionHeader label="Amenities" sectionKey="amenities" />
          {expandedSections.amenities && (
            <div className="mt-3 flex flex-wrap gap-2">
              {AMENITIES.map(amenity => (
                <button
                  key={amenity}
                  onClick={() => handleAmenityToggle(amenity)}
                  className={`px-4 py-2 rounded-full text-sm font-medium transition-colors min-h-[44px] ${
                    filters.amenities.includes(amenity)
                      ? 'bg-neutral-950 text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {amenity}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* ── Actions ───────────────────────────────────────── */}
        <div className="border-t border-slate-100 pt-4 flex gap-3">
          <button
            onClick={resetFilters}
            className="flex-1 px-4 py-3 text-sm font-medium text-neutral-950 border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors min-h-[44px]"
          >
            Reset
          </button>
          <button
            onClick={onClose}
            className="flex-1 px-4 py-3 text-sm font-semibold text-white bg-neutral-950 hover:bg-neutral-900 rounded-lg transition-colors active:scale-95 min-h-[44px]"
          >
            Apply Filters
          </button>
        </div>

      </div>
    </BottomSheet>
  );
}