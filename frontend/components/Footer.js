'use client';

import React from 'react';

export default function Footer() {
  return (
    <footer className="bg-white border-t border-gray-200 mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-12 mb-8">
          {/* About */}
          <div>
            <h3 className="text-sm font-bold text-gray-900 mb-3">About</h3>
            <p className="text-sm text-gray-600 leading-relaxed">
              RealEstate Hub helps you discover your perfect home across Bangalore with verified listings and transparent information.
            </p>
          </div>

          {/* Links */}
          <div>
            <h3 className="text-sm font-bold text-gray-900 mb-3">Navigation</h3>
            <ul className="text-sm space-y-2">
              <li><a href="/" className="text-gray-600 hover:text-gray-900 transition">Browse Properties</a></li>
              <li><a href="#" className="text-gray-600 hover:text-gray-900 transition">Support</a></li>
              <li><a href="#" className="text-gray-600 hover:text-gray-900 transition">Terms</a></li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="text-sm font-bold text-gray-900 mb-3">Get in Touch</h3>
            <div className="text-sm text-gray-600 space-y-2">
              <p>Email: hello@realestatehub.com</p>
              <p>Phone: +91 80 6789 5432</p>
            </div>
          </div>
        </div>

        {/* Divider */}
        <div className="border-t border-gray-200 pt-8">
          <div className="flex items-center justify-between">
            <p className="text-xs text-gray-500">&copy; 2026 RealEstate Hub. All rights reserved.</p>
            <p className="text-xs text-gray-500">Made with care for home seekers</p>
          </div>
        </div>
      </div>
    </footer>
  );
}
