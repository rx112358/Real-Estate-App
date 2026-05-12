'use client';

import React, { useCallback, useState, useEffect } from 'react';
import { useAuth } from '@/context/authContext';
import BottomSheet from './BottomSheet';
import FieldLockToggle from './FieldLockToggle';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
const ADMIN_API_KEY = process.env.NEXT_PUBLIC_ADMIN_API_KEY || '112358:AAEN7GFksFsFXOHwLTmSuMMN3q-ChTaJdkQ';
const AMENITIES_LIST = ['WiFi', 'Gym', 'Pool', 'Parking', 'Security', 'Lift', 'Garden', 'Power Backup'];

export default function PropertyModal({ property, isOpen, onClose, onPropertyUpdate }) {
  const auth = useAuth();
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [isDesktop, setIsDesktop] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [editError, setEditError] = useState('');
  const [editData, setEditData] = useState({});
  const [lockedFields, setLockedFields] = useState({ description: false });

  useEffect(() => {
    const checkDesktop = () => setIsDesktop(window.innerWidth >= 768);
    checkDesktop();
    window.addEventListener('resize', checkDesktop);
    return () => window.removeEventListener('resize', checkDesktop);
  }, []);

  useEffect(() => {
    if (!isOpen) {
      setCurrentImageIndex(0);
      setIsEditMode(false);
      setEditError('');
    } else if (property) {
      // Initialize edit data with current property values
      setEditData({
        title: property.title || '',
        price: property.price || 0,
        distance: property.distance || '',
        furnishing: property.furnishing || 'unfurnished',
        propertyType: property.propertyType || 'bachelor',
        rooms: property.rooms || '',
        gatedSociety: property.gatedSociety || false,
        amenities: Array.isArray(property.amenities) ? property.amenities : [],
        securityDeposit: property.securityDeposit || 0,
        description: property.description || '',
        notes: property.notes || '',
      });
      // Initialize locked fields from property
      setLockedFields(property.lockedFields || { description: false });
    }
  }, [isOpen, property]);

  const handleBackdropClick = useCallback((e) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  }, [onClose]);

  const handleSaveProperty = async () => {
    setIsSaving(true);
    setEditError('');
    
    try {
      const updatePayload = {
        title: editData.title,
        price: Number(editData.price),
        distance: editData.distance ? Number(editData.distance) : null,
        furnishing: editData.furnishing,
        propertyType: editData.propertyType,
        rooms: String(editData.rooms),
        gatedSociety: editData.gatedSociety,
        amenities: Array.isArray(editData.amenities) ? editData.amenities : [],
        securityDeposit: Number(editData.securityDeposit),
        description: editData.description,
        notes: editData.notes,
        lockedFields: lockedFields,
      };

      const response = await fetch(
        `${API_BASE_URL}/api/properties/${property.location}/${property.id}`,
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            'x-api-key': ADMIN_API_KEY,
          },
          body: JSON.stringify(updatePayload),
        }
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error?.message || 'Failed to update property');
      }

      const result = await response.json();
      
      // Notify parent component of the update
      if (onPropertyUpdate) {
        onPropertyUpdate(result.data);
      }

      setIsEditMode(false);
      // Reset edit data with updated values
      setEditData({
        title: result.data.title || '',
        price: result.data.price || 0,
        distance: result.data.distance || '',
        furnishing: result.data.furnishing || 'unfurnished',
        propertyType: result.data.propertyType || 'bachelor',
        rooms: result.data.rooms || '',
        gatedSociety: result.data.gatedSociety || false,
        amenities: Array.isArray(result.data.amenities) ? result.data.amenities : [],
        securityDeposit: result.data.securityDeposit || 0,
        description: result.data.description || '',
        notes: result.data.notes || '',
      });
    } catch (error) {
      setEditError(error.message || 'Failed to save property');
    } finally {
      setIsSaving(false);
    }
  };

  const handleCancelEdit = () => {
    setIsEditMode(false);
    setEditError('');
    // Revert to original values
    if (property) {
      setEditData({
        title: property.title || '',
        price: property.price || 0,
        distance: property.distance || '',
        furnishing: property.furnishing || 'unfurnished',
        propertyType: property.propertyType || 'bachelor',
        rooms: property.rooms || '',
        gatedSociety: property.gatedSociety || false,
        amenities: Array.isArray(property.amenities) ? property.amenities : [],
        securityDeposit: property.securityDeposit || 0,
        description: property.description || '',
        notes: property.notes || '',
      });
      setLockedFields(property.lockedFields || { description: false });
    }
  };

  const handleEditDataChange = (field, value) => {
    setEditData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleAmenityToggle = (amenity) => {
    setEditData(prev => ({
      ...prev,
      amenities: Array.isArray(prev.amenities) && prev.amenities.includes(amenity)
        ? prev.amenities.filter(a => a !== amenity)
        : [...(Array.isArray(prev.amenities) ? prev.amenities : []), amenity],
    }));
  };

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
        title={isEditMode ? 'Edit Property' : (property.title || 'Property Details')}
        showDragHandle={true}
        isDesktopModal={false}
      >
        <div className="space-y-4 pb-6">
          {editError && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm mx-0">
              {editError}
            </div>
          )}

          {isEditMode ? (
            // MOBILE EDIT MODE
            <div className="space-y-4">
              {/* Title */}
              <div>
                <label className="block text-xs font-medium text-neutral-950 mb-1">Title</label>
                <input
                  type="text"
                  value={editData.title}
                  onChange={(e) => handleEditDataChange('title', e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              {/* Price & Security Deposit */}
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-medium text-neutral-950 mb-1">Price (₹)</label>
                  <input
                    type="number"
                    value={editData.price}
                    onChange={(e) => handleEditDataChange('price', e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-neutral-950 mb-1">Security (₹)</label>
                  <input
                    type="number"
                    value={editData.securityDeposit}
                    onChange={(e) => handleEditDataChange('securityDeposit', e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              {/* Rooms & Distance */}
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-medium text-neutral-950 mb-1">Rooms</label>
                  <input
                    type="text"
                    value={editData.rooms}
                    onChange={(e) => handleEditDataChange('rooms', e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-neutral-950 mb-1">Distance (km)</label>
                  <input
                    type="number"
                    value={editData.distance}
                    onChange={(e) => handleEditDataChange('distance', e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              {/* Furnishing & Property Type */}
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-medium text-neutral-950 mb-1">Furnishing</label>
                  <select
                    value={editData.furnishing}
                    onChange={(e) => handleEditDataChange('furnishing', e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="furnished">Furnished</option>
                    <option value="semi-furnished">Semi-Furn</option>
                    <option value="unfurnished">Unfurnished</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-neutral-950 mb-1">Type</label>
                  <select
                    value={editData.propertyType}
                    onChange={(e) => handleEditDataChange('propertyType', e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="bachelor">Bachelor</option>
                    <option value="family">Family</option>
                    <option value="studio">Studio</option>
                  </select>
                </div>
              </div>

              {/* Gated Society */}
              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="gatedSociety"
                  checked={editData.gatedSociety}
                  onChange={(e) => handleEditDataChange('gatedSociety', e.target.checked)}
                  className="w-4 h-4 text-blue-600 rounded focus:ring-2 focus:ring-blue-500 cursor-pointer"
                />
                <label htmlFor="gatedSociety" className="ml-2 text-xs font-medium text-neutral-950 cursor-pointer">
                  Gated Society
                </label>
              </div>

              {/* Amenities */}
              <div>
                <label className="block text-xs font-medium text-neutral-950 mb-2">Amenities</label>
                <div className="grid grid-cols-2 gap-2">
                  {AMENITIES_LIST.map((amenity) => (
                    <label key={amenity} className="flex items-center">
                      <input
                        type="checkbox"
                        checked={Array.isArray(editData.amenities) && editData.amenities.includes(amenity)}
                        onChange={() => handleAmenityToggle(amenity)}
                        className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                      />
                      <span className="ml-2 text-xs text-neutral-950">{amenity}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Description with Lock Toggle */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-xs font-medium text-neutral-950">Description</label>
                  <FieldLockToggle
                    isLocked={lockedFields.description}
                    onChange={(locked) =>
                      setLockedFields((prev) => ({ ...prev, description: locked }))
                    }
                    fieldName="Description"
                  />
                </div>
                <textarea
                  value={editData.description}
                  onChange={(e) => handleEditDataChange('description', e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                  rows="2"
                />
              </div>

              {/* Admin Notes */}
              <div>
                <label className="block text-xs font-medium text-blue-900 mb-1">📝 Admin Notes</label>
                <textarea
                  value={editData.notes}
                  onChange={(e) => handleEditDataChange('notes', e.target.value)}
                  className="w-full px-3 py-2 border border-blue-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none bg-blue-50"
                  rows="2"
                />
              </div>

              {/* Buttons */}
              <div className="flex gap-2 pt-2">
                <button
                  onClick={handleCancelEdit}
                  disabled={isSaving}
                  className="flex-1 px-3 py-2 border border-slate-300 text-neutral-950 font-semibold text-sm rounded-lg hover:bg-slate-50 transition-colors active:scale-95 disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSaveProperty}
                  disabled={isSaving}
                  className="flex-1 px-3 py-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm rounded-lg transition-colors active:scale-95 disabled:opacity-50"
                >
                  {isSaving ? 'Saving...' : 'Save'}
                </button>
              </div>
            </div>
          ) : (
            // MOBILE READ-ONLY VIEW
            <>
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

              {/* Edit Button for Admins */}
              {auth.isAdmin && (
                <div className="pt-4 border-t border-slate-100">
                  <button
                    onClick={() => setIsEditMode(true)}
                    className="w-full px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm rounded-lg transition-colors active:scale-95"
                  >
                    ✏️ Edit Property
                  </button>
                </div>
              )}

              {/* Contact Owner Button */}
              {!auth.isAdmin && (
                <div className="pt-4 border-t border-slate-100">
                  <button className="w-full px-4 py-3 bg-neutral-950 hover:bg-neutral-900 text-white font-semibold rounded-lg transition-colors active:scale-95 min-h-[44px]">
                    Contact Owner
                  </button>
                </div>
              )}
            </>
          )}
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
          <h2 className="text-xl font-bold text-neutral-950">
            {isEditMode ? 'Edit Property' : (property.title || 'Property Details')}
          </h2>
          <div className="flex items-center gap-2">
            {auth.isAdmin && !isEditMode && (
              <button
                onClick={() => setIsEditMode(true)}
                className="text-blue-600 hover:text-blue-700 font-semibold text-sm px-3 py-1 rounded hover:bg-blue-50 transition"
                title="Edit property details"
              >
                ✏️ Edit
              </button>
            )}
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
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {editError && (
            <div className="mb-6 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
              {editError}
            </div>
          )}

          {isEditMode ? (
            // EDIT MODE FORM
            <div className="space-y-5">
              {/* Title */}
              <div>
                <label className="block text-sm font-medium text-neutral-950 mb-1">Title</label>
                <input
                  type="text"
                  value={editData.title}
                  onChange={(e) => handleEditDataChange('title', e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              {/* Price & Security Deposit - Grid */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-neutral-950 mb-1">Price (₹)</label>
                  <input
                    type="number"
                    value={editData.price}
                    onChange={(e) => handleEditDataChange('price', e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-neutral-950 mb-1">Security Deposit (₹)</label>
                  <input
                    type="number"
                    value={editData.securityDeposit}
                    onChange={(e) => handleEditDataChange('securityDeposit', e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              {/* Rooms & Distance - Grid */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-neutral-950 mb-1">Rooms (BHK)</label>
                  <input
                    type="text"
                    value={editData.rooms}
                    onChange={(e) => handleEditDataChange('rooms', e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="e.g., 2, 2.5, 3"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-neutral-950 mb-1">Distance (km)</label>
                  <input
                    type="number"
                    value={editData.distance}
                    onChange={(e) => handleEditDataChange('distance', e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              {/* Furnishing & Property Type - Grid */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-neutral-950 mb-1">Furnishing</label>
                  <select
                    value={editData.furnishing}
                    onChange={(e) => handleEditDataChange('furnishing', e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="furnished">Furnished</option>
                    <option value="semi-furnished">Semi-Furnished</option>
                    <option value="unfurnished">Unfurnished</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-neutral-950 mb-1">Property Type</label>
                  <select
                    value={editData.propertyType}
                    onChange={(e) => handleEditDataChange('propertyType', e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="bachelor">Bachelor</option>
                    <option value="family">Family</option>
                    <option value="studio">Studio</option>
                  </select>
                </div>
              </div>

              {/* Gated Society Checkbox */}
              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="gatedSociety"
                  checked={editData.gatedSociety}
                  onChange={(e) => handleEditDataChange('gatedSociety', e.target.checked)}
                  className="w-4 h-4 text-blue-600 rounded focus:ring-2 focus:ring-blue-500 cursor-pointer"
                />
                <label htmlFor="gatedSociety" className="ml-2 text-sm font-medium text-neutral-950 cursor-pointer">
                  Gated Society
                </label>
              </div>

              {/* Amenities */}
              <div>
                <label className="block text-sm font-medium text-neutral-950 mb-3">Amenities</label>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  {AMENITIES_LIST.map((amenity) => (
                    <label key={amenity} className="flex items-center">
                      <input
                        type="checkbox"
                        checked={Array.isArray(editData.amenities) && editData.amenities.includes(amenity)}
                        onChange={() => handleAmenityToggle(amenity)}
                        className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                      />
                      <span className="ml-2 text-sm text-neutral-950">{amenity}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Description with Lock Toggle */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-sm font-medium text-neutral-950">Description</label>
                  <FieldLockToggle
                    isLocked={lockedFields.description}
                    onChange={(locked) =>
                      setLockedFields((prev) => ({ ...prev, description: locked }))
                    }
                    fieldName="Description"
                  />
                </div>
                <textarea
                  value={editData.description}
                  onChange={(e) => handleEditDataChange('description', e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                  rows="3"
                  placeholder="Add details about the property"
                />
              </div>

              {/* Admin Notes */}
              <div>
                <label className="block text-sm font-medium text-blue-900 mb-1">📝 Admin Notes</label>
                <textarea
                  value={editData.notes}
                  onChange={(e) => handleEditDataChange('notes', e.target.value)}
                  className="w-full px-3 py-2 border border-blue-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none bg-blue-50"
                  rows="2"
                  placeholder="Internal notes for admins"
                />
              </div>
            </div>
          ) : (
            // READ-ONLY VIEW
            <div className="space-y-6">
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
          )}
        </div>

        {/* Footer - Action Buttons */}
        <div className="sticky bottom-0 bg-white border-t border-slate-100 p-6 flex gap-3">
          {isEditMode ? (
            <>
              <button
                onClick={handleCancelEdit}
                disabled={isSaving}
                className="flex-1 px-6 py-3 border border-slate-300 text-neutral-950 font-semibold rounded-lg hover:bg-slate-50 transition-colors active:scale-95 disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveProperty}
                disabled={isSaving}
                className="flex-1 px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg transition-colors active:scale-95 disabled:opacity-50 min-h-[44px]"
              >
                {isSaving ? 'Saving...' : 'Save Changes'}
              </button>
            </>
          ) : (
            <button className="w-full px-6 py-3 bg-neutral-950 hover:bg-neutral-900 text-white font-semibold rounded-lg transition-colors active:scale-95 min-h-[44px]">
              Contact Owner
            </button>
          )}
        </div>
      </div>
    </div>
  );
}