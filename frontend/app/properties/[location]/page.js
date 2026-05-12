'use client';

import { useState, useCallback, useEffect, use } from 'react';
import Link from 'next/link';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import PropertyCard from '@/components/PropertyCard';
import PropertyModal from '@/components/PropertyModal';
import FilterBottomSheet from '@/components/FilterBottomSheet';
import LocationSelector from '@/components/LocationSelector';
import LocationDropdown from '@/components/LocationDropdown';
import { LOCATIONS } from '@/config/locations.config';
import { apiClient, APIError } from '@/lib/api';

/**
 * Properties Listing Page - Mobile-First Design
 * Single-column on mobile, 2-column on tablet, 3-column on desktop
 */
export default function PropertiesPage({ params }) {
  const resolvedParams = use(params);
  const location = resolvedParams.location || 'jp_nagar';

  const [properties, setProperties] = useState([]);
  const [filteredProperties, setFilteredProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedProperty, setSelectedProperty] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [activeFilters, setActiveFilters] = useState({});

  /**
   * Fetch all properties for the location
   */
  const fetchProperties = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      if (!location) {
        throw new Error('Location is required');
      }

      const cleanLocation = location.replace(':', '');
      const propertyList = await apiClient.getProperties(cleanLocation);

      setProperties(propertyList);
      setFilteredProperties(propertyList);
    } catch (err) {
      const errorMessage =
        err instanceof APIError
          ? err.message
          : err?.message || 'Failed to fetch properties';
      setError(errorMessage);
      setProperties([]);
      setFilteredProperties([]);
    } finally {
      setLoading(false);
    }
  }, [location]);

  /**
   * Load properties on mount or location change
   */
  useEffect(() => {
    fetchProperties();
  }, [fetchProperties]);

  /**
   * Comprehensive filtering logic
   */
  const handleFilterChange = useCallback(
    (filters) => {
      if (!Array.isArray(properties)) {
        setFilteredProperties([]);
        return;
      }

      setActiveFilters(filters);
      let filtered = [...properties];

      // 1. Price Range Filter
      filtered = filtered.filter((p) => {
        const price = Number(p.price) || 0;
        return (
          price >= Number(filters.minPrice || 0) &&
          price <= Number(filters.maxPrice || 500000)
        );
      });

      // 2. Furnishing Filter
      if (filters.furnishing && filters.furnishing !== 'all') {
        filtered = filtered.filter((p) => p.furnishing === filters.furnishing);
      }

      // 3. Distance Filter
      if (filters.maxDistance && filters.maxDistance > 0) {
        filtered = filtered.filter(
          (p) => Number(p.distance || 0) <= Number(filters.maxDistance)
        );
      }

      // 4. Security Deposit Filter
      filtered = filtered.filter((p) => {
        const deposit = Number(p.securityDeposit || 0);
        return (
          deposit >= Number(filters.minDeposit || 0) &&
          deposit <= Number(filters.maxDeposit || 500000)
        );
      });

      // 5. Rooms Filter
      if (filters.minRooms !== undefined || filters.maxRooms !== undefined) {
        filtered = filtered.filter((p) => {
          const rooms = Number(p.rooms) || 0;
          const minRooms = Number(filters.minRooms || 0);
          const maxRooms = Number(filters.maxRooms || 10);
          return rooms >= minRooms && rooms <= maxRooms;
        });
      }

      // 6. Amenities Filter
      if (filters.amenities && filters.amenities.length > 0) {
        filtered = filtered.filter((p) =>
          filters.amenities.every((amenity) =>
            p.amenities?.some(
              (a) => a.toLowerCase() === amenity.toLowerCase()
            )
          )
        );
      }

      setFilteredProperties(filtered);
    },
    [properties]
  );

  /**
   * Handle property card click
   */
  const handleCardClick = useCallback((property) => {
    setSelectedProperty(property);
    setIsModalOpen(true);
  }, []);

  /**
   * Close modal
   */
  const handleCloseModal = useCallback(() => {
    setIsModalOpen(false);
    setSelectedProperty(null);
  }, []);

  /**
   * Count active filters
   */
  const getActiveFilterCount = () => {
    let count = 0;
    if (activeFilters.minPrice > 0) count++;
    if (activeFilters.maxPrice < 500000) count++;
    if (activeFilters.minRooms > 0) count++;
    if (activeFilters.maxRooms < 10) count++;
    if (activeFilters.furnishing) count++;
    if (activeFilters.maxDistance > 0) count++;
    if (activeFilters.minDeposit > 0) count++;
    if (activeFilters.amenities?.length > 0) count++;
    return count;
  };

  const currentLocationName =
    LOCATIONS.find((l) => l.id === location)?.name ||
    location.replace(/_/g, ' ').replace(':', '');

  /**
   * Handle location change
   */
  const handleLocationChange = useCallback((locationId) => {
    // Navigation handled by Link in LocationDropdown
  }, []);

  const LoadingSkeleton = () => (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {[...Array(6)].map((_, i) => (
        <div key={i} className="bg-slate-200 animate-pulse rounded-xl h-64" />
      ))}
    </div>
  );

  const EmptyState = () => (
    <div className="text-center py-12">
      <svg
        className="w-16 h-16 text-slate-300 mx-auto mb-4"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={1.5}
          d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4"
        />
      </svg>
      <h3 className="text-lg font-semibold text-slate-700 mb-2">
        No properties found
      </h3>
      <p className="text-slate-500 text-sm">
        Try adjusting your filters
      </p>
    </div>
  );

  const ErrorState = () => (
    <div className="bg-red-50 border-l-4 border-red-500 p-6 rounded-r-lg">
      <div className="flex items-start">
        <svg
          className="w-6 h-6 text-red-600 flex-shrink-0 mt-0.5"
          fill="currentColor"
          viewBox="0 0 20 20"
        >
          <path
            fillRule="evenodd"
            d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
            clipRule="evenodd"
          />
        </svg>
        <div className="ml-3">
          <p className="text-base font-semibold text-red-800">
            Unable to load properties
          </p>
          <p className="text-sm text-red-700 mt-1">{error}</p>
          <button
            onClick={fetchProperties}
            className="mt-3 inline-flex items-center px-4 py-2 border border-red-600 text-sm font-medium rounded-lg text-red-600 hover:bg-red-50 transition-colors active:scale-95"
          >
            Try Again
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-white flex flex-col">
      <Header />
      <LocationSelector currentLocation={location} />

      <main className="flex-grow w-full">
        {/* Filter Toolbar: Location dropdown + Property count + Filters button */}
        <div className="sticky top-[133px] md:top-[61px] z-20 bg-white border-b border-slate-100">
          <div className="px-4 py-3 space-y-3">
            {/* Location Dropdown Filter */}
            <div className="flex gap-2 items-center">
              <label className="text-sm font-medium text-slate-700 whitespace-nowrap">
                Location:
              </label>
              <div className="flex-1 max-w-xs">
                <LocationDropdown 
                  currentLocation={location}
                  onLocationChange={handleLocationChange}
                  showBorder
                />
              </div>
            </div>

            {/* Property count + Filters button */}
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-slate-700">
                {loading ? 'Loading...' : `${filteredProperties.length} properties`}
              </span>
              <button
                onClick={() => setIsFilterOpen(true)}
                className="flex items-center gap-2 px-3 py-2 bg-neutral-950 hover:bg-neutral-900 text-white text-sm font-medium rounded-lg transition-colors active:scale-95 relative min-h-[44px]"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" />
                </svg>
                Filters
                {getActiveFilterCount() > 0 && (
                  <span className="absolute -top-1 -right-1 w-5 h-5 bg-blue-600 text-white text-xs font-bold rounded-full flex items-center justify-center">
                    {getActiveFilterCount()}
                  </span>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Content Area */}
        <div className="px-4 py-6">
          {error && <ErrorState />}

          {loading && !error && <LoadingSkeleton />}

          {!loading && !error && filteredProperties.length === 0 && (
            <EmptyState />
          )}

          {!loading && !error && filteredProperties.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredProperties.map((property) => (
                <PropertyCard
                  key={property.id}
                  property={property}
                  onCardClick={handleCardClick}
                />
              ))}
            </div>
          )}
        </div>
      </main>

      {/* Property Detail Modal/BottomSheet */}
      <PropertyModal 
        property={selectedProperty} 
        isOpen={isModalOpen} 
        onClose={handleCloseModal}
        onPropertyUpdate={(updatedProperty) => {
          // Update the selected property in the modal
          setSelectedProperty(updatedProperty);
          // Update in properties list
          setProperties(properties.map(p => p.id === updatedProperty.id ? updatedProperty : p));
          // Update in filtered properties list
          setFilteredProperties(filteredProperties.map(p => p.id === updatedProperty.id ? updatedProperty : p));
        }}
      />

      {/* Filter BottomSheet */}
      <FilterBottomSheet
        isOpen={isFilterOpen}
        onClose={() => setIsFilterOpen(false)}
        onFilterChange={handleFilterChange}
        activeFilterCount={getActiveFilterCount()}
      />

      <Footer />
    </div>
  );
}
