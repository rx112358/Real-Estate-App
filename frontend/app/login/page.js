'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/authContext';

const ADMIN_TOKEN = process.env.NEXT_PUBLIC_ADMIN_TOKEN || '';
const USER_TOKEN = process.env.NEXT_PUBLIC_USER_TOKEN || '';

export default function Login() {
  const router = useRouter();
  const auth = useAuth();
  const [token, setToken] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleTokenLogin = () => {
    if (!token.trim()) {
      setError('Please enter your access token');
      return;
    }

    setLoading(true);
    setError('');

    try {
      // Check if token matches admin token
      if (token.trim() === ADMIN_TOKEN.trim()) {
        auth.loginAsAdmin(token);
      } else {
        // Otherwise treat as user token
        auth.loginAsUser(token);
      }
      router.push('/');
    } catch (err) {
      setError('Login failed. Please try again.');
      setLoading(false);
    }
  };

  const handleGuestLogin = () => {
    auth.loginAsGuest();
    router.push('/');
  };

  return (
    <div className="min-h-screen bg-white flex flex-col items-center justify-center px-4">
      <div className="w-full max-w-md">
        {/* Header */}
        <div className="text-center mb-10">
          <h1 className="text-4xl font-bold text-neutral-950 mb-2">RealEstate</h1>
          <p className="text-slate-600">Find your ideal property</p>
        </div>

        {/* Login Card */}
        <div className="bg-white rounded-lg border border-slate-200 shadow-sm p-8">
          {error && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
              {error}
            </div>
          )}

          {/* Token Login Section */}
          <div className="space-y-5 mb-8">
            <div>
              <label className="block text-sm font-semibold text-neutral-950 mb-3">
                Access Token
              </label>
              <input
                type="password"
                value={token}
                onChange={(e) => setToken(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && !loading && handleTokenLogin()}
                placeholder="Enter your access token"
                disabled={loading}
                className="w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-neutral-950 focus:border-transparent transition disabled:bg-slate-50 disabled:cursor-not-allowed"
              />
              <p className="text-xs text-slate-500 mt-2">
                Contact the administrator to receive your access token
              </p>
            </div>

            <button
              onClick={handleTokenLogin}
              disabled={loading}
              className="w-full bg-neutral-950 hover:bg-neutral-900 disabled:bg-slate-400 text-white font-semibold py-2.5 rounded-lg transition-colors min-h-[44px]"
            >
              {loading ? 'Logging in...' : 'Login'}
            </button>
          </div>

          {/* Divider */}
          <div className="flex items-center gap-3 mb-8">
            <div className="flex-1 h-px bg-slate-200"></div>
            <span className="text-xs text-slate-500 font-medium">OR</span>
            <div className="flex-1 h-px bg-slate-200"></div>
          </div>

          {/* Guest Login Section */}
          <div>
            <p className="text-sm text-slate-600 mb-4">
              Browse properties without an account
            </p>
            <button
              onClick={handleGuestLogin}
              className="w-full px-4 py-2.5 border-2 border-slate-300 text-neutral-950 font-semibold rounded-lg hover:border-slate-400 hover:bg-slate-50 transition-colors min-h-[44px]"
            >
              Continue as Guest
            </button>
          </div>
        </div>

        {/* Footer */}
        <p className="text-center text-slate-500 text-xs mt-8">
          © 2026 RealEstate. All rights reserved.
        </p>
      </div>
    </div>
  );
}
