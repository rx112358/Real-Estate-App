'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { useAuth } from '@/context/authContext';
import LocationDropdown from '@/components/LocationDropdown';
import FieldLockToggle from '@/components/FieldLockToggle';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
const ADMIN_API_KEY = process.env.NEXT_PUBLIC_ADMIN_API_KEY || '112358:AAEN7GFksFsFXOHwLTmSuMMN3q-ChTaJdkQ';

const AMENITIES_LIST = ['WiFi', 'Gym', 'Pool', 'Parking', 'Security', 'Lift', 'Garden', 'Power Backup'];

export default function AddProperty() {
  const router = useRouter();
  const auth = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Redirect if not admin
  useEffect(() => {
    if (!auth.loading && !auth.isAdmin) {
      router.push('/');
    }
  }, [auth.loading, auth.isAdmin, router]);

  const [formData, setFormData] = useState({
    title: '',
    location: '',
    price: '',
    distance: '',
    furnishing: 'semi-furnished',
    propertyType: 'family',
    rooms: '1',
    gatedSociety: false,
    amenities: [],
    securityDeposit: '',
    description: '',
    notes: '',
    owner_id: 1,
  });

  // Track which fields are locked (hidden from non-admin users)
  const [lockedFields, setLockedFields] = useState({
    description: false,
  });

  const [pictures, setPictures] = useState([]);
  const [previewImages, setPreviewImages] = useState([]);
  const [uploadProgress, setUploadProgress] = useState({});
  const [uploadedImageIds, setUploadedImageIds] = useState([]);

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const handleAmenityToggle = (amenity) => {
    setFormData((prev) => ({
      ...prev,
      amenities: prev.amenities.includes(amenity)
        ? prev.amenities.filter((a) => a !== amenity)
        : [...prev.amenities, amenity],
    }));
  };

  // Compress image by reducing quality and size (moderate compression since stored separately)
  const compressImage = (file) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = (event) => {
        const img = new Image();
        img.src = event.target?.result;
        img.onload = () => {
          const canvas = document.createElement('canvas');
          let width = img.width;
          let height = img.height;

          // Max dimensions 1000x750 (better quality)
          const maxWidth = 1000;
          const maxHeight = 750;
          if (width > height) {
            if (width > maxWidth) {
              height = Math.round((height * maxWidth) / width);
              width = maxWidth;
            }
          } else {
            if (height > maxHeight) {
              width = Math.round((width * maxHeight) / height);
              height = maxHeight;
            }
          }

          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          ctx?.drawImage(img, 0, 0, width, height);

          // Compress to JPEG quality 0.8 for good balance
          const compressedDataUrl = canvas.toDataURL('image/jpeg', 0.8);
          resolve(compressedDataUrl);
        };
        img.onerror = () => {
          reject(new Error('Failed to load image'));
        };
      };
      reader.onerror = () => {
        reject(new Error('Failed to read file'));
      };
    });
  };

  const handlePictureSelect = async (e) => {
    const files = Array.from(e.target.files || []);
    const maxFiles = 6;
    
    if (pictures.length + files.length > maxFiles) {
      setError(`Maximum ${maxFiles} pictures allowed`);
      return;
    }

    setError('');
    
    for (const file of files) {
      try {
        // Validate file type
        if (!file.type.startsWith('image/')) {
          setError('Only image files are allowed');
          continue;
        }

        // Validate original file size (max 3MB since stored separately)
        if (file.size > 3 * 1024 * 1024) {
          setError('Image size must be less than 3MB');
          continue;
        }

        // Compress the image
        const compressedDataUrl = await compressImage(file);
        
        // Store for preview and later upload
        setPictures((prev) => [...prev, compressedDataUrl]);
        setPreviewImages((prev) => [...prev, compressedDataUrl]);
      } catch (err) {
        setError(`Failed to process image: ${err instanceof Error ? err.message : 'Unknown error'}`);
      }
    }

    // Reset file input
    e.target.value = '';
  };

  const uploadImage = async (imageData, location, index) => {
    try {
      setUploadProgress((prev) => ({ ...prev, [index]: 'uploading' }));
      const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
      
      const response = await fetch(`${baseUrl}/api/properties/${location}/upload-image`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': ADMIN_API_KEY,
        },
        body: JSON.stringify({ imageData }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error?.message || errorData.error || 'Failed to upload image');
      }

      const responseData = await response.json();
      setUploadProgress((prev) => ({ ...prev, [index]: 'success' }));
      
      // Extract fileId from standardized response structure
      // Backend returns: { success: true, data: { imageUrl, fileId }, ... }
      // We store the fileId, not the URL - the URL is just for preview
      const fileId = responseData.data?.fileId || responseData.fileId;
      
      if (!fileId) {
        throw new Error('No file ID returned from server');
      }
      
      // Store fileId for property creation
      setUploadedImageIds((prev) => [...prev, fileId]);
      
      // Return URL for preview purposes (optional)
      return responseData.data?.imageUrl || `/api/properties/image/${fileId}`;
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unknown error';
      setUploadProgress((prev) => ({ ...prev, [index]: 'error' }));
      setError(`Image ${index + 1} upload failed: ${msg}`);
      throw err;
    }
  };

  const removePicture = (index) => {
    setPictures((prev) => prev.filter((_, i) => i !== index));
    setPreviewImages((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      // Validate required fields
      if (!formData.title || !formData.location || !formData.price || !formData.securityDeposit) {
        throw new Error('Please fill in all required fields');
      }

      let imageIds = [];

      // Upload all images first if any are selected
      if (pictures.length > 0) {
        try {
          const uploadPromises = pictures.map((pic, idx) =>
            uploadImage(pic, formData.location, idx)
          );
          imageIds = await Promise.all(uploadPromises);
        } catch (err) {
          throw new Error('Failed to upload one or more images');
        }
      }

      // Create property payload with array of image IDs (not base64)
      const payload = {
        ...formData,
        price: parseInt(formData.price),
        distance: parseFloat(formData.distance),
        rooms: parseInt(formData.rooms),
        securityDeposit: parseInt(formData.securityDeposit),
        pictures: imageIds, // Array of image reference IDs
        lockedFields, // Fields hidden from non-admin users
      };

      const response = await fetch(
        `${API_BASE_URL}/api/properties/${encodeURIComponent(formData.location)}`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-api-key': ADMIN_API_KEY,
          },
          body: JSON.stringify(payload),
        }
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error?.message || 'Failed to create property');
      }

      const data = await response.json();
      setSuccess('Property created successfully!');

      // Reset form
      setFormData({
        title: '',
        location: '',
        price: '',
        distance: '',
        furnishing: 'semi-furnished',
        propertyType: 'family',
        rooms: '1',
        gatedSociety: false,
        amenities: [],
        securityDeposit: '',
        description: '',
        notes: '',
        owner_id: 1,
      });
      setLockedFields({
        description: false,
      });
      setPictures([]);
      setPreviewImages([]);
      setUploadProgress({});
      setUploadedImageIds([]);

      // Redirect to home after 2 seconds
      setTimeout(() => {
        router.push('/');
      }, 2000);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <Header />
      
      <main className="flex-1 max-w-4xl mx-auto w-full px-4 py-8">
        <div className="bg-white rounded-lg shadow-lg p-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-6">Add New Property</h1>

          {error && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700">
              {error}
            </div>
          )}

          {success && (
            <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg text-green-700">
              {success} Redirecting...
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Title */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Property Title *
              </label>
              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleInputChange}
                placeholder="e.g., Modern 2BHK Apartment in Indiranagar"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
              />
            </div>

            {/* Location */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Location *
              </label>
              <LocationDropdown
                value={formData.location}
                onChange={(locationId) =>
                  setFormData((prev) => ({ ...prev, location: locationId }))
                }
                placeholder="Select location..."
              />
            </div>

            {/* Price and Distance */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Price (₹/month) *
                </label>
                <input
                  type="number"
                  name="price"
                  value={formData.price}
                  onChange={handleInputChange}
                  placeholder="35000"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Distance (km)
                </label>
                <input
                  type="number"
                  step="0.1"
                  name="distance"
                  value={formData.distance}
                  onChange={handleInputChange}
                  placeholder="8.5"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            </div>

            {/* Rooms and Property Type */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Number of Rooms *
                </label>
                <select
                  name="rooms"
                  value={formData.rooms}
                  onChange={handleInputChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="1">1 Room</option>
                  <option value="2">2 Rooms</option>
                  <option value="3">3 Rooms</option>
                  <option value="4">4 Rooms</option>
                  <option value="5">5+ Rooms</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Property Type *
                </label>
                <select
                  name="propertyType"
                  value={formData.propertyType}
                  onChange={handleInputChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="bachelor">Bachelor</option>
                  <option value="family">Family</option>
                </select>
              </div>
            </div>

            {/* Furnishing */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Furnishing *
              </label>
              <select
                name="furnishing"
                value={formData.furnishing}
                onChange={handleInputChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="unfurnished">Unfurnished</option>
                <option value="semi-furnished">Semi-furnished</option>
                <option value="furnished">Furnished</option>
              </select>
            </div>

            {/* Security Deposit */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Security Deposit (₹) *
              </label>
              <input
                type="number"
                name="securityDeposit"
                value={formData.securityDeposit}
                onChange={handleInputChange}
                placeholder="70000"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
              />
            </div>

            {/* Gated Society */}
            <div className="flex items-center">
              <input
                type="checkbox"
                name="gatedSociety"
                checked={formData.gatedSociety}
                onChange={handleInputChange}
                className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
              />
              <label className="ml-2 block text-sm text-gray-700">
                Gated Society
              </label>
            </div>

            {/* Amenities */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-3">
                Amenities
              </label>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {AMENITIES_LIST.map((amenity) => (
                  <label key={amenity} className="flex items-center">
                    <input
                      type="checkbox"
                      checked={formData.amenities.includes(amenity)}
                      onChange={() => handleAmenityToggle(amenity)}
                      className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                    />
                    <span className="ml-2 block text-sm text-gray-700">{amenity}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Description */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="block text-sm font-medium text-gray-700">
                  Description
                </label>
                <FieldLockToggle
                  isLocked={lockedFields.description}
                  onChange={(locked) =>
                    setLockedFields((prev) => ({ ...prev, description: locked }))
                  }
                  fieldName="Description"
                />
              </div>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleInputChange}
                placeholder="Describe the property, amenities, and other details..."
                rows="4"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            {/* Notes - Admin only */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <span className="text-red-600">🔒</span> Internal Notes (Admin Only)
              </label>
              <textarea
                name="notes"
                value={formData.notes}
                onChange={handleInputChange}
                placeholder="Add internal notes visible only to admins (e.g., tenant requirements, special notes)..."
                rows="3"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-blue-50"
              />
              <p className="text-xs text-gray-500 mt-1">Only admins can see these notes</p>
            </div>

            {/* Picture Upload */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Upload Pictures (Max 6)
              </label>
              <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-blue-500 transition">
                <input
                  type="file"
                  multiple
                  accept="image/*"
                  onChange={handlePictureSelect}
                  className="hidden"
                  id="picture-input"
                  disabled={pictures.length >= 6 || loading}
                />
                <label htmlFor="picture-input" className={`cursor-pointer block ${(pictures.length >= 6 || loading) ? 'opacity-50' : ''}`}>
                  <svg className="w-10 h-10 mx-auto text-gray-400 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                  <p className="text-gray-700 font-medium">Click to upload or drag and drop</p>
                  <p className="text-xs text-gray-500 mt-1">PNG, JPG, GIF up to 3MB each</p>
                  {pictures.length > 0 && (
                    <p className="text-sm text-blue-600 mt-2 font-semibold">{pictures.length}/{6} picture(s) selected</p>
                  )}
                </label>
              </div>

              {/* Picture Previews with Upload Status */}
              {previewImages.length > 0 && (
                <div className="mt-4">
                  <h3 className="text-sm font-medium text-gray-700 mb-3">Preview ({previewImages.length}/6)</h3>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                    {previewImages.map((image, idx) => (
                      <div key={idx} className="relative group">
                        <div className="relative w-full h-24">
                          <img
                            src={image}
                            alt={`Preview ${idx + 1}`}
                            className="w-full h-full object-cover rounded-lg border border-gray-200"
                          />
                          
                          {/* Upload Status Overlay */}
                          {uploadProgress[idx] && (
                            <div className="absolute inset-0 bg-black bg-opacity-40 rounded-lg flex items-center justify-center">
                              {uploadProgress[idx] === 'uploading' && (
                                <div className="flex flex-col items-center gap-1">
                                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                                  <span className="text-xs text-white font-semibold">Uploading...</span>
                                </div>
                              )}
                              {uploadProgress[idx] === 'success' && (
                                <div className="flex flex-col items-center gap-1">
                                  <svg className="w-6 h-6 text-green-400" fill="currentColor" viewBox="0 0 20 20">
                                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                                  </svg>
                                  <span className="text-xs text-white font-semibold">Done</span>
                                </div>
                              )}
                              {uploadProgress[idx] === 'error' && (
                                <div className="flex flex-col items-center gap-1">
                                  <svg className="w-6 h-6 text-red-400" fill="currentColor" viewBox="0 0 20 20">
                                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                                  </svg>
                                  <span className="text-xs text-white font-semibold">Error</span>
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                        
                        {/* Remove Button */}
                        {!loading && (
                          <button
                            type="button"
                            onClick={() => removePicture(idx)}
                            className="absolute top-1 right-1 bg-red-600 hover:bg-red-700 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition"
                            title="Remove picture"
                          >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                          </button>
                        )}
                        
                        <p className="text-xs text-gray-600 text-center mt-1">#{idx + 1}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Submit Button */}
            <div className="flex gap-4">
              <button
                type="submit"
                disabled={loading}
                className="flex-1 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white font-semibold py-3 rounded-lg transition"
              >
                {loading ? (pictures.length > 0 ? 'Uploading images & creating...' : 'Creating...') : 'Create Property'}
              </button>
              <button
                type="button"
                onClick={() => router.push('/')}
                className="flex-1 bg-gray-300 hover:bg-gray-400 text-gray-800 font-semibold py-3 rounded-lg transition"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      </main>

      <Footer />
    </div>
  );
}
