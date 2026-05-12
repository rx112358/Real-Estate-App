'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/authContext';

export default function Header() {
  const router = useRouter();
  const auth = useAuth();
  const [isReady, setIsReady] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  useEffect(() => {
    setIsReady(true);
  }, []);

  useEffect(() => {
    if (isMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isMenuOpen]);

  if (auth.loading) {
    return null;
  }

  const handleLogout = () => {
    auth.logout();
    setIsMenuOpen(false);
    if (isReady) {
      router.push('/login');
    }
  };

  const handleNavClick = () => {
    setIsMenuOpen(false);
  };

  return (
    <header className="bg-white border-b border-slate-100 sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 active:scale-95 transition-transform">
          <div className="w-10 h-10 bg-neutral-950 rounded-lg flex items-center justify-center text-white font-bold text-sm">
            RE
          </div>
          <div className="hidden sm:block">
            <h1 className="text-lg font-bold text-neutral-950">RealEstate</h1>
            <p className="text-xs text-slate-500">Find your home</p>
          </div>
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center gap-6">
          <Link href="/" className="text-sm text-slate-700 hover:text-neutral-950 transition-colors">
            Browse
          </Link>
          
          {auth.isAdmin && (
            <Link href="/add-property" className="text-sm text-slate-700 hover:text-neutral-950 transition-colors">
              Add Property
            </Link>
          )}
          
          {auth.isAdmin ? (
            <button
              onClick={handleLogout}
              className="px-4 py-2 text-sm font-medium text-white bg-neutral-950 hover:bg-neutral-900 rounded-lg transition-colors active:scale-95"
            >
              Logout
            </button>
          ) : (
            <Link href="/login" className="px-4 py-2 text-sm font-medium text-white bg-neutral-950 hover:bg-neutral-900 rounded-lg transition-colors active:scale-95">
              Login
            </Link>
          )}
        </nav>

        {/* Mobile Hamburger */}
        <button
          onClick={() => setIsMenuOpen(!isMenuOpen)}
          className="md:hidden p-2 hover:bg-slate-100 rounded-lg transition-colors active:scale-90"
          aria-label="Toggle menu"
        >
          <svg className="w-6 h-6 text-neutral-950" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={isMenuOpen ? "M6 18L18 6M6 6l12 12" : "M4 6h16M4 12h16M4 18h16"} />
          </svg>
        </button>
      </div>

      {/* Mobile Full-Screen Navigation */}
      {isMenuOpen && (
        <div className="fixed inset-0 top-[61px] bg-white z-40 md:hidden flex flex-col">
          <nav className="flex-1 px-4 py-6 space-y-4">
            <Link
              href="/"
              onClick={handleNavClick}
              className="block px-4 py-3 text-base font-medium text-neutral-950 hover:bg-slate-100 rounded-lg transition-colors"
            >
              Browse Properties
            </Link>
            
            {auth.isAdmin && (
              <Link
                href="/add-property"
                onClick={handleNavClick}
                className="block px-4 py-3 text-base font-medium text-neutral-950 hover:bg-slate-100 rounded-lg transition-colors"
              >
                Add Property
              </Link>
            )}
          </nav>

          {/* Auth Button at Bottom */}
          <div className="border-t border-slate-100 p-4">
            {auth.isAdmin ? (
              <button
                onClick={handleLogout}
                className="w-full px-4 py-3 text-base font-semibold text-white bg-neutral-950 hover:bg-neutral-900 rounded-lg transition-colors active:scale-95"
              >
                Logout
              </button>
            ) : (
              <Link
                href="/login"
                onClick={handleNavClick}
                className="block w-full px-4 py-3 text-base font-semibold text-white bg-neutral-950 hover:bg-neutral-900 rounded-lg transition-colors active:scale-95 text-center"
              >
                Login
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
