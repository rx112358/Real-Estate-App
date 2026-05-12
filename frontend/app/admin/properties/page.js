'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { useAuth } from '@/context/authContext';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
const ADMIN_API_KEY = process.env.NEXT_PUBLIC_ADMIN_API_KEY || '112358:AAEN7GFksFsFXOHwLTmSuMMN3q-ChTaJdkQ';

const FIELD_OPTIONS = ['price', 'securityDeposit', 'description', 'owner_id', 'amenities'];

export default function AdminProperties() {
  const router = useRouter();
  const auth = useAuth();
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedProperty, setSelectedProperty] = useState(null);
  const [error, setError] = useState('');
  const [generatedToken, setGeneratedToken] = useState(null);

  // Redirect if not admin
  useEffect(() => {
    if (!auth.loading && !auth.isAdmin) {
      router.push('/');
    }
  }, [auth.loading, auth.isAdmin, router]);

  // Load properties
  useEffect(() => {
    if (!auth.isAdmin) return;
    
    const loadProperties = async () => {
      try {
        const response = await fetch(`${API_BASE_URL}/api/properties/Bangalore`, {
          headers: {
            'x-api-key': ADMIN_API_KEY,
          },
        });
        const data = await response.json();
        setProperties(data.data || []);
      } catch (err) {
        setError('Failed to load properties');
      } finally {
        setLoading(false);
      }
    };

    loadProperties();
  }, [auth.isAdmin]);

  const toggleFieldLock = async (propertyId, fieldName, currentLocked) => {
    try {
      const endpoint = currentLocked ? 'unlock-field' : 'lock-field';
      const response = await fetch(
        `${API_BASE_URL}/api/properties/Bangalore/${propertyId}/${endpoint}`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-api-key': ADMIN_API_KEY,
          },
          body: JSON.stringify({ fieldName }),
        }
      );

      if (!response.ok) throw new Error('Failed to update field lock');

      const data = await response.json();
      setSelectedProperty(data.data);
      setProperties(properties.map(p => p.id === propertyId ? data.data : p));
    } catch (err) {
      setError(err.message);
    }
  };

  const generateUserToken = async (propertyId) => {
    try {
      const response = await fetch(
        `${API_BASE_URL}/api/properties/Bangalore/${propertyId}/generate-token`,
        {
          method: 'POST',
          headers: {
            'x-api-key': ADMIN_API_KEY,
          },
        }
      );

      if (!response.ok) throw new Error('Failed to generate token');

      const data = await response.json();
      setGeneratedToken(data.data);
    } catch (err) {
      setError(err.message);
    }
  };

  if (!auth.isAdmin) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <Header />

      <main className="flex-1 max-w-6xl mx-auto w-full px-4 py-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">Property Management</h1>

        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700">
            {error}
          </div>
        )}

        {loading ? (
          <div className="text-center py-12">Loading properties...</div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Properties List */}
            <div className="lg:col-span-1">
              <div className="bg-white rounded-lg shadow divide-y max-h-96 overflow-y-auto">
                {properties.map((property) => (
                  <button
                    key={property.id}
                    onClick={() => setSelectedProperty(property)}
                    className={`w-full text-left p-4 hover:bg-blue-50 transition ${
                      selectedProperty?.id === property.id ? 'bg-blue-50 border-l-4 border-blue-600' : ''
                    }`}
                  >
                    <h3 className="font-semibold text-gray-900 truncate">{property.title}</h3>
                    <p className="text-sm text-gray-500">ID: {property.id}</p>
                  </button>
                ))}
              </div>
            </div>

            {/* Property Details */}
            {selectedProperty && (
              <div className="lg:col-span-2">
                <div className="bg-white rounded-lg shadow p-6">
                  <h2 className="text-2xl font-bold text-gray-900 mb-6">{selectedProperty.title}</h2>

                  {/* Field Lock Controls */}
                  <div className="mb-8">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Field Access Control</h3>
                    <p className="text-sm text-gray-600 mb-4">
                      Locked fields require a user token to view. Guests will see "LOCKED".
                    </p>

                    <div className="space-y-3">
                      {FIELD_OPTIONS.map((field) => {
                        const isLocked = selectedProperty.lockedFields?.[field] || false;
                        return (
                          <div key={field} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                            <div>
                              <p className="font-medium text-gray-900 capitalize">{field}</p>
                              <p className="text-sm text-gray-500">
                                {isLocked ? '🔒 Locked - Requires token' : '🔓 Unlocked - Visible to all'}
                              </p>
                            </div>
                            <button
                              onClick={() => toggleFieldLock(selectedProperty.id, field, isLocked)}
                              className={`px-4 py-2 rounded-lg font-medium transition ${
                                isLocked
                                  ? 'bg-yellow-100 hover:bg-yellow-200 text-yellow-800'
                                  : 'bg-green-100 hover:bg-green-200 text-green-800'
                              }`}
                            >
                              {isLocked ? 'Unlock' : 'Lock'}
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Generate Token */}
                  <div className="border-t pt-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">User Token</h3>
                    <p className="text-sm text-gray-600 mb-4">
                      Generate a unique token to share with users who should see locked fields.
                    </p>

                    <button
                      onClick={() => generateUserToken(selectedProperty.id)}
                      className="bg-blue-600 hover:bg-blue-700 text-white font-semibold px-6 py-2 rounded-lg transition"
                    >
                      Generate New Token
                    </button>

                    {generatedToken && (
                      <div className="mt-4 p-4 bg-green-50 border border-green-200 rounded-lg">
                        <p className="text-sm text-gray-600 mb-2">New token created:</p>
                        <div className="bg-white p-2 rounded font-mono text-sm break-all">
                          {generatedToken.token}
                        </div>
                        <p className="text-xs text-gray-500 mt-2">
                          Share this token with users to grant access to locked fields.
                        </p>
                      </div>
                    )}

                    {selectedProperty.userTokens && selectedProperty.userTokens.length > 0 && (
                      <div className="mt-4">
                        <p className="text-sm font-medium text-gray-900 mb-2">
                          Active Tokens ({selectedProperty.userTokens.length})
                        </p>
                        <div className="space-y-2">
                          {selectedProperty.userTokens.map((token, idx) => (
                            <div key={idx} className="text-xs bg-gray-100 p-2 rounded font-mono break-all">
                              {token}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
