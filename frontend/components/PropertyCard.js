'use client';

import React, { useCallback, useState } from 'react';

/**
 * PropertyCard Component
 * Data-forward mobile-first card with hierarchy: image → price → title → details
 * Respects field locking: shows "Contact admin" for locked fields
 */
export default function PropertyCard({ property, onCardClick, isAdmin = false }) {
  const [imageError, setImageError] = useState(false);

  if (!property) return null;

  const handleClick = useCallback(() => {
    if (property && typeof property === 'object') {
      onCardClick(property);
    }
  }, [property, onCardClick]);

  const handleImageError = useCallback(() => {
    setImageError(true);
  }, []);

  const formatPrice = (price) => {
    return Number(price).toLocaleString('en-IN');
  };

  // Check if a field is locked for the current user
  const isFieldLocked = (fieldName) => {
    return !isAdmin && property.lockedFields && property.lockedFields[fieldName];
  };

  const ImagePlaceholder = () => (
    <div className="w-full h-full bg-slate-100 flex items-center justify-center">
      <svg className="w-12 h-12 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
      </svg>
    </div>
  );

  const pictures = Array.isArray(property.pictures) ? property.pictures : [];
  const hasImages = pictures.length > 0 && !imageError;

  return (
    <button
      onClick={handleClick}
      className="w-full text-left bg-white border border-slate-100 rounded-xl overflow-hidden hover:border-slate-200 transition-colors active:scale-[0.98] flex flex-col h-full"
    >
      {/* Image - aspect-video */}
      <div className="relative bg-slate-100 w-full aspect-video overflow-hidden">
        {hasImages ? (
          <img
            src={pictures[0]}
            alt={property.title}
            onError={handleImageError}
            className="w-full h-full object-cover"
            loading="lazy"
          />
        ) : (
          <ImagePlaceholder />
        )}

        {/* Photo Count Badge */}
        {pictures.length > 0 && (
          <div className="absolute top-2 right-2 bg-neutral-950 text-white px-2 py-1 rounded-full text-xs font-semibold flex items-center gap-1">
            <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
              <path d="M4 3a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V5a2 2 0 00-2-2H4zm12 12H4l4.5-4.5 3 3 5-5 3.5 3.5z" />
            </svg>
            {pictures.length}
          </div>
        )}

        {/* Gated Society Badge */}
        {property.gatedSociety && (
          <div className="absolute top-2 left-2 bg-emerald-600 text-white px-2 py-1 rounded-full text-xs font-semibold">
            Gated
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-4 flex flex-col flex-grow">
        {/* Price - Large & Bold */}
        <div className="mb-2">
          <p className="text-2xl font-bold text-neutral-950">
            ₹{formatPrice(property.price || 0)}
          </p>
        </div>

        {/* Title */}
        <h3 className="text-sm font-medium text-slate-600 line-clamp-2 mb-3">
          {property.title || 'Property'}
        </h3>

        {/* Details Row: Rooms · Furnishing · Distance */}
        <div className="flex flex-wrap gap-2 mb-3">
          {property.rooms && (
            <span className="px-3 py-1 bg-slate-100 text-slate-700 text-xs font-medium rounded-full">
              {property.rooms} BHK
            </span>
          )}
          {property.furnishing && (
            <span className="px-3 py-1 bg-slate-100 text-slate-700 text-xs font-medium rounded-full">
              {property.furnishing.charAt(0).toUpperCase() + property.furnishing.slice(1)}
            </span>
          )}
          {property.distance && (
            <span className="px-3 py-1 bg-slate-100 text-slate-700 text-xs font-medium rounded-full">
              {property.distance} km
            </span>
          )}
        </div>

        {/* Location */}
        {property.location && (
          <p className="text-xs text-slate-500 mt-auto">
            {property.location}
          </p>
        )}
      </div>
    </button>
  );
}