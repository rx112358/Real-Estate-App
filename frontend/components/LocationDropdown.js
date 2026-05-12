'use client';

import { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { LOCATIONS } from '@/config/locations.config';

/**
 * LocationDropdown Component
 * 
 * Features:
 * - Auto-suggest based on typed letters
 * - Max 3 items visible at a time with scrolling
 * - Mobile-friendly with keyboard support
 * - Click or keyboard to select
 * - Optional Link-based navigation (for properties page)
 */
export default function LocationDropdown({ 
  value, 
  onChange, 
  currentLocation,
  placeholder = 'Select location...',
  showBorder = false 
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [filteredLocations, setFilteredLocations] = useState(LOCATIONS);
  const [highlightedIndex, setHighlightedIndex] = useState(0);
  const inputRef = useRef(null);
  const dropdownRef = useRef(null);
  const listRef = useRef(null);

  // Support both controlled (value) and properties page (currentLocation) modes
  const activeLocation = value || currentLocation;
  const selectedLocation = LOCATIONS.find(loc => loc.id === activeLocation);

  // Filter locations based on search
  useEffect(() => {
    const searchLower = search.toLowerCase();
    const filtered = LOCATIONS.filter(loc =>
      loc.name.toLowerCase().includes(searchLower) ||
      loc.id.toLowerCase().includes(searchLower)
    );
    setFilteredLocations(filtered);
    setHighlightedIndex(0);
  }, [search]);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Scroll highlighted item into view
  useEffect(() => {
    if (listRef.current && highlightedIndex >= 0) {
      const items = listRef.current.querySelectorAll('[role="option"]');
      if (items[highlightedIndex]) {
        items[highlightedIndex].scrollIntoView({ block: 'nearest' });
      }
    }
  }, [highlightedIndex]);

  const handleOpen = () => {
    setIsOpen(true);
    setSearch('');
    setTimeout(() => inputRef.current?.focus(), 0);
  };

  const handleSelect = (locationId) => {
    // If currentLocation is provided, this is the properties page version - use Link
    if (currentLocation !== undefined) {
      // Link will handle navigation, just close dropdown
      setIsOpen(false);
      setSearch('');
    } else {
      // Otherwise use the onChange callback
      onChange?.(locationId);
      setIsOpen(false);
      setSearch('');
    }
  };

  const handleKeyDown = (e) => {
    if (!isOpen) {
      if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowDown') {
        e.preventDefault();
        handleOpen();
      }
      return;
    }

    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        setHighlightedIndex(prev =>
          prev < filteredLocations.length - 1 ? prev + 1 : prev
        );
        break;

      case 'ArrowUp':
        e.preventDefault();
        setHighlightedIndex(prev => (prev > 0 ? prev - 1 : prev));
        break;

      case 'Enter':
        e.preventDefault();
        if (filteredLocations[highlightedIndex]) {
          handleSelect(filteredLocations[highlightedIndex].id);
        }
        break;

      case 'Escape':
        e.preventDefault();
        setIsOpen(false);
        break;

      default:
        break;
    }
  };

  return (
    <div ref={dropdownRef} className="relative w-full">
      {/* Trigger Button */}
      {!isOpen ? (
        <button
          type="button"
          onClick={handleOpen}
          className={`w-full px-4 py-2 rounded-lg text-left bg-white transition-all ${
            showBorder
              ? 'border border-slate-300 hover:border-slate-400 focus:ring-2 focus:ring-neutral-950 focus:border-transparent'
              : 'border border-gray-300 hover:border-gray-400 focus:ring-2 focus:ring-blue-500 focus:border-transparent'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className={selectedLocation ? 'text-gray-900 font-medium' : 'text-gray-500'}>
              {selectedLocation ? selectedLocation.name : placeholder}
            </span>
            <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
            </svg>
          </div>
        </button>
      ) : null}

      {/* Dropdown Menu */}
      {isOpen && (
        <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-gray-300 rounded-lg shadow-lg z-50">
          {/* Search Input */}
          <div className="p-3 border-b border-gray-200">
            <input
              ref={inputRef}
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Type to search..."
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          {/* Options List - Max 3 visible */}
          {filteredLocations.length > 0 ? (
            <ul
              ref={listRef}
              className="max-h-[150px] overflow-y-auto"
              role="listbox"
            >
              {filteredLocations.map((location, index) => {
                // If currentLocation is provided, use Link navigation
                if (currentLocation !== undefined) {
                  return (
                    <li key={location.id} role="option" aria-selected={activeLocation === location.id}>
                      <Link
                        href={`/properties/${location.id}`}
                        onClick={() => {
                          setIsOpen(false);
                          setSearch('');
                        }}
                        className={`block px-4 py-2 cursor-pointer transition-colors ${
                          highlightedIndex === index
                            ? 'bg-blue-50 text-blue-900'
                            : activeLocation === location.id
                            ? 'bg-neutral-100 text-neutral-900 font-medium'
                            : 'text-gray-900 hover:bg-gray-50'
                        }`}
                      >
                        <div className="font-medium">{location.name}</div>
                        <div className="text-xs text-gray-500">{location.region}</div>
                      </Link>
                    </li>
                  );
                }

                // Otherwise use callback
                return (
                  <li
                    key={location.id}
                    role="option"
                    aria-selected={activeLocation === location.id}
                    onClick={() => handleSelect(location.id)}
                    className={`px-4 py-2 cursor-pointer transition-colors ${
                      highlightedIndex === index
                        ? 'bg-blue-50 text-blue-900'
                        : activeLocation === location.id
                        ? 'bg-blue-100 text-blue-900 font-medium'
                        : 'text-gray-900 hover:bg-gray-50'
                    }`}
                  >
                    <div className="font-medium">{location.name}</div>
                    <div className="text-xs text-gray-500">{location.region}</div>
                  </li>
                );
              })}
            </ul>
          ) : (
            <div className="px-4 py-3 text-center text-gray-500 text-sm">
              No locations found
            </div>
          )}
        </div>
      )}
    </div>
  );
}
