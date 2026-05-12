'use client';

import React, { useCallback, useState, useEffect } from 'react';
import { useAuth } from '@/context/authContext';
import BottomSheet from './BottomSheet';

export default function PropertyModal({ property, isOpen, onClose }) {
  const auth = useAuth();
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [isDesktop, setIsDesktop] = useState(false);

  useEffect(() => {
    const checkDesktop = () => setIsDesktop(window.innerWidth >= 768);
    checkDesktop();
    window.addEventListener('resize', checkDesktop);
    return () => window.removeEventListener('resize', checkDesktop);
  }, []);

  useEffect(() => {
    if (!isOpen) {
      setCurrentImageIndex(0);
    }
  }, [isOpen]);

  const handleBackdropClick = useCallback((e) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  }, [onClose]);

  const nextImage = useCallback(() => {
    if (Array.isArray(property?.pictures) && property.pictures.length > 0) {
      setCurrentImageIndex((prev) => (prev + 1) % property.pictures.length);
    }
  }, [property?.pictures]);

  const prevImage = useCallback(() => {
    if (Array.isArray(property?.pictures) && property.pictures.length > 0) {
      setCurrentImageIndex((prev) => (prev - 1 + property.pictures.length) % property.pictures.length);
    }
  }, [property?.pictures]);

  const goToImage = useCallback((index) => {
    setCurrentImageIndex(index);
  }, []);

  // Helper to check if field is locked for current user
  const isFieldLocked = (fieldName) => {
    return !auth.isAdmin && property.lockedFields && property.lockedFields[fieldName];
  };

  if (!isOpen || !property) return null;

  const pictures = Array.isArray(property.pictures) ? property.pictures : [];
  const hasImages = pictures.length > 0;
  const currentImage = hasImages ? pictures[currentImageIndex] : null;

  const formatPrice = (price) => {
    return Number(price).toLocaleString('en-IN');
  };

  // Mobile: BottomSheet
  if (!isDesktop) {
    return (
      <BottomSheet
        isOpen={isOpen}
        onClose={onClose}
        title={property.title || 'Property Details'}
        showDragHandle={true}
        isDesktopModal={false}
      >
        <div className="space-y-6 pb-6">
          {/* Image Carousel */}
          {hasImages && (
            <div>
              <div className="relative bg-slate-100 rounded-xl overflow-hidden mb-3" style={{ paddingBottom: '66.67%' }}>
                <img
                  src={currentImage}
                  alt={`Slide ${currentImageIndex + 1}`}
                  className="absolute inset-0 w-full h-full object-cover"
                />

                {pictures.length > 1 && (
                  <>
                    <button
                      onClick={prevImage}
                      className="absolute left-2 top-1/2 -translate-y-1/2 bg-black bg-opacity-50 hover:bg-opacity-75 text-white rounded-full p-2 transition active:scale-90"
                      aria-label="Previous"
                    >
                      <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M12.707 5.293a1 1 0 010 1.414L9.414 10l3.293 3.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z" clipRule="evenodd" />
                      </svg>
                    </button>
                    <button
                      onClick={nextImage}
                      className="absolute right-2 top-1/2 -translate-y-1/2 bg-black bg-opacity-50 hover:bg-opacity-75 text-white rounded-full p-2 transition active:scale-90"
                      aria-label="Next"
                    >
                      <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd" />
                      </svg>
                    </button>
                  </>
                )}

                {pictures.length > 1 && (
                  <div className="absolute bottom-2 right-2 bg-black bg-opacity-50 text-white text-xs font-semibold px-2 py-1 rounded-full">
                    {currentImageIndex + 1} / {pictures.length}
                  </div>
                )}
              </div>

              {/* Thumbnail Strip */}
              {pictures.length > 1 && (
                <div className="flex gap-2 overflow-x-auto pb-2">
                  {pictures.map((pic, idx) => (
                    <button
                      key={idx}
                      onClick={() => goToImage(idx)}
                      className={`flex-shrink-0 w-12 h-12 rounded-lg overflow-hidden border-2 transition ${
                        idx === currentImageIndex
                          ? 'border-neutral-950'
                          : 'border-slate-200 opacity-60 hover:opacity-100'
                      }`}
                    >
                      <img src={pic} alt={`Thumb ${idx + 1}`} className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Details Section */}
          <div className="space-y-4">
            {/* Price */}
            <div>
              <p className="text-3xl font-bold text-neutral-950 mb-1">
                ₹{formatPrice(property.price || 0)}
              </p>
              {property.securityDeposit && property.securityDeposit > 0 && (
                <p className="text-sm text-slate-600">
                  Security: ₹{formatPrice(property.securityDeposit)}
                </p>
              )}
            </div>

            {/* Key Details Grid */}
            <div className="grid grid-cols-3 gap-4">
              <div className="text-center">
                <p className="text-2xl font-bold text-neutral-950">{property.rooms || '-'}</p>
                <p className="text-xs text-slate-600 mt-1">Rooms</p>
              </div>
              <div className="text-center">
                <p className="text-lg font-semibold text-neutral-950 truncate">
                  {property.furnishing
                    ? property.furnishing.charAt(0).toUpperCase() + property.furnishing.slice(1)
                    : '-'}
                </p>
                <p className="text-xs text-slate-600 mt-1">Furnishing</p>
              </div>
              <div className="text-center">
                <p className="text-lg font-semibold text-neutral-950">{property.distance || '-'}</p>
                <p className="text-xs text-slate-600 mt-1">km away</p>
              </div>
            </div>

            {/* Amenities */}
            {property.amenities && property.amenities.length > 0 && (
              <div>
                <h3 className="text-sm font-semibold text-neutral-950 mb-2">Amenities</h3>
                <div className="flex flex-wrap gap-2">
                  {property.amenities.map((amenity, idx) => (
                    <span key={idx} className="px-3 py-1 bg-slate-100 text-slate-700 text-xs rounded-full">
                      {amenity}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Description */}
            {!isFieldLocked('description') && property.description && (
              <div>
                <h3 className="text-sm font-semibold text-neutral-950 mb-2">About</h3>
                <p className="text-sm text-slate-600 leading-relaxed">{property.description}</p>
              </div>
            )}
            {isFieldLocked('description') && (
              <div>
                <p className="text-sm font-medium text-amber-600 bg-amber-50 px-3 py-2 rounded">
                  🔒 Description - Contact admin for details
                </p>
              </div>
            )}

            {/* Admin-only Notes */}
            {auth.isAdmin && property.notes && (
              <div className="border-t border-blue-100 pt-4 mt-4">
                <h3 className="text-sm font-semibold text-blue-900 mb-2 flex items-center gap-2">
                  <span className="text-lg">📝</span> Admin Notes
                </h3>
                <p className="text-sm text-blue-700 bg-blue-50 px-3 py-2 rounded leading-relaxed">
                  {property.notes}
                </p>
              </div>
            )}
          </div>

          {/* Contact Owner Button */}
          <div className="pt-4 border-t border-slate-100">
            <button className="w-full px-4 py-3 bg-neutral-950 hover:bg-neutral-900 text-white font-semibold rounded-lg transition-colors active:scale-95 min-h-[44px]">
              Contact Owner
            </button>
          </div>
        </div>
      </BottomSheet>
    );
  }

  // Desktop: Modal
  return (
    <div
      className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4"
      onClick={handleBackdropClick}
    >
      <div className="bg-white rounded-2xl shadow-xl max-w-2xl max-h-[90vh] overflow-y-auto w-full flex flex-col">
        {/* Header */}
        <div className="sticky top-0 bg-white border-b border-slate-100 px-6 py-4 flex items-center justify-between">
          <h2 className="text-xl font-bold text-neutral-950">{property.title || 'Property Details'}</h2>
          <button
            onClick={onClose}
            className="text-slate-500 hover:text-neutral-950 transition-colors p-2 -mr-2"
            aria-label="Close"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Image Slideshow */}
          {hasImages && (
            <div>
              <div className="relative bg-slate-100 rounded-xl overflow-hidden mb-4" style={{ paddingBottom: '66.67%' }}>
                <img
                  src={currentImage}
                  alt={`Property slide ${currentImageIndex + 1}`}
                  className="absolute inset-0 w-full h-full object-cover"
                />

                {pictures.length > 1 && (
                  <>
                    <button
                      onClick={prevImage}
                      className="absolute left-2 top-1/2 -translate-y-1/2 bg-black bg-opacity-50 hover:bg-opacity-75 text-white rounded-full p-2 transition"
                      aria-label="Previous image"
                    >
                      <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M12.707 5.293a1 1 0 010 1.414L9.414 10l3.293 3.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z" clipRule="evenodd" />
                      </svg>
                    </button>
                    <button
                      onClick={nextImage}
                      className="absolute right-2 top-1/2 -translate-y-1/2 bg-black bg-opacity-50 hover:bg-opacity-75 text-white rounded-full p-2 transition"
                      aria-label="Next image"
                    >
                      <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd" />
                      </svg>
                    </button>
                  </>
                )}

                {pictures.length > 1 && (
                  <div className="absolute bottom-2 right-2 bg-black bg-opacity-50 text-white text-xs font-semibold px-2 py-1 rounded-full">
                    {currentImageIndex + 1} / {pictures.length}
                  </div>
                )}
              </div>

              {/* Thumbnail Strip */}
              {pictures.length > 1 && (
                <div className="flex gap-2 overflow-x-auto pb-2">
                  {pictures.map((pic, idx) => (
                    <button
                      key={idx}
                      onClick={() => goToImage(idx)}
                      className={`flex-shrink-0 w-16 h-16 rounded-lg overflow-hidden border-2 transition ${
                        idx === currentImageIndex
                          ? 'border-neutral-950'
                          : 'border-slate-200 opacity-60 hover:opacity-100'
                      }`}
                    >
                      <img src={pic} alt={`Thumbnail ${idx + 1}`} className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Details Section */}
          <div className="space-y-6">
            {/* Price */}
            <div className="border-b border-slate-100 pb-4">
              {isFieldLocked('price') ? (
                <p className="text-lg font-medium text-amber-600 bg-amber-50 px-3 py-2 rounded">
                  🔒 Contact admin for pricing
                </p>
              ) : (
                <>
                  <p className="text-4xl font-bold text-neutral-950 mb-2">
                    ₹{formatPrice(property.price || 0)}
                  </p>
                  {property.securityDeposit && property.securityDeposit > 0 && (
                    <p className="text-sm text-slate-600">
                      Security Deposit: ₹{formatPrice(property.securityDeposit)}
                    </p>
                  )}
                </>
              )}
            </div>

            {/* Details Grid */}
            <div className="grid grid-cols-3 gap-6">
              <div>
                <p className="text-3xl font-bold text-neutral-950">{property.rooms || '-'}</p>
                <p className="text-sm text-slate-600 mt-2">Rooms (BHK)</p>
              </div>
              <div>
                <p className="text-lg font-semibold text-neutral-950">
                  {property.furnishing
                    ? property.furnishing.charAt(0).toUpperCase() + property.furnishing.slice(1)
                    : '-'}
                </p>
                <p className="text-sm text-slate-600 mt-2">Furnishing</p>
              </div>
              <div>
                <p className="text-lg font-semibold text-neutral-950">{property.distance || '-'}</p>
                <p className="text-sm text-slate-600 mt-2">km away</p>
              </div>
            </div>

            {/* Amenities */}
            {!isFieldLocked('amenities') && property.amenities && property.amenities.length > 0 && (
              <div className="border-t border-slate-100 pt-4">
                <h3 className="text-sm font-semibold text-neutral-950 mb-3">Amenities</h3>
                <div className="flex flex-wrap gap-2">
                  {property.amenities.map((amenity, idx) => (
                    <span key={idx} className="px-3 py-1 bg-slate-100 text-slate-700 text-sm rounded-full">
                      {amenity}
                    </span>
                  ))}
                </div>
              </div>
            )}
            {isFieldLocked('amenities') && (
              <div className="border-t border-slate-100 pt-4">
                <p className="text-sm font-medium text-amber-600 bg-amber-50 px-3 py-2 rounded">
                  🔒 Amenities - Contact admin for details
                </p>
              </div>
            )}

            {/* Description */}
            {!isFieldLocked('description') && property.description && (
              <div className="border-t border-slate-100 pt-4">
                <h3 className="text-sm font-semibold text-neutral-950 mb-3">About This Property</h3>
                <p className="text-sm text-slate-600 leading-relaxed">{property.description}</p>
              </div>
            )}
            {isFieldLocked('description') && (
              <div className="border-t border-slate-100 pt-4">
                <p className="text-sm font-medium text-amber-600 bg-amber-50 px-3 py-2 rounded">
                  🔒 Description - Contact admin for details
                </p>
              </div>
            )}

            {/* Admin-only Notes */}
            {auth.isAdmin && property.notes && (
              <div className="border-t border-blue-100 pt-4">
                <h3 className="text-sm font-semibold text-blue-900 mb-3 flex items-center gap-2">
                  <span className="text-lg">📝</span> Admin Notes
                </h3>
                <p className="text-sm text-blue-700 bg-blue-50 px-3 py-2 rounded leading-relaxed">
                  {property.notes}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Contact Button - Sticky Footer */}
        <div className="sticky bottom-0 bg-white border-t border-slate-100 p-6">
          <button className="w-full px-6 py-3 bg-neutral-950 hover:bg-neutral-900 text-white font-semibold rounded-lg transition-colors active:scale-95 min-h-[44px]">
            Contact Owner
          </button>
        </div>
      </div>
    </div>
  );
}