'use client';

import React, { useEffect, useState } from 'react';

/**
 * BottomSheet Component
 * Mobile-first bottom sheet modal with drag handle
 * Desktop: center modal (max-w-2xl)
 * Mobile: full-screen sheet sliding up from bottom
 *
 * FIX: isAnimating now resets to false on close and uses requestAnimationFrame
 * on open so the CSS transition fires correctly every time, not just the first.
 */
export default function BottomSheet({
  isOpen,
  onClose,
  children,
  title,
  showDragHandle = true,
  isDesktopModal = false
}) {
  const [isDesktop, setIsDesktop] = useState(false);
  const [isAnimating, setIsAnimating] = useState(false);

  useEffect(() => {
    const checkDesktop = () => setIsDesktop(window.innerWidth >= 768);
    checkDesktop();
    window.addEventListener('resize', checkDesktop);
    return () => window.removeEventListener('resize', checkDesktop);
  }, []);

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      // Defer to next frame so the element mounts first, then the transition fires
      requestAnimationFrame(() => setIsAnimating(true));
    } else {
      setIsAnimating(false);
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  const handleBackdropClick = (e) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  if (!isOpen) return null;

  // Desktop view: centered modal
  if (isDesktop && isDesktopModal) {
    return (
      <div
        className={`fixed inset-0 bg-black z-50 flex items-center justify-center p-4 transition-opacity duration-200 ${
          isAnimating ? 'bg-opacity-50' : 'bg-opacity-0'
        }`}
        onClick={handleBackdropClick}
      >
        <div
          className={`bg-white rounded-2xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto transition-transform duration-300 transform ${
            isAnimating ? 'scale-100' : 'scale-95'
          }`}
        >
          {title && (
            <div className="sticky top-0 bg-white border-b border-slate-100 px-6 py-4 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-neutral-950">{title}</h2>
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
          )}
          <div className="p-6">{children}</div>
        </div>
      </div>
    );
  }

  // Mobile view: bottom sheet
  return (
    <div
      className={`fixed inset-0 z-50 transition-opacity duration-200 ${
        isAnimating ? 'bg-black bg-opacity-40' : 'bg-black bg-opacity-0'
      }`}
      onClick={handleBackdropClick}
    >
      <div
        className={`fixed bottom-0 left-0 right-0 bg-white rounded-t-2xl shadow-xl max-h-[85vh] flex flex-col transition-transform duration-300 ease-out transform ${
          isAnimating ? 'translate-y-0' : 'translate-y-full'
        } safe-area-bottom`}
      >
        {/* Drag Handle */}
        {showDragHandle && (
          <div className="flex justify-center pt-3 pb-2">
            <div className="w-12 h-1 bg-slate-300 rounded-full"></div>
          </div>
        )}

        {/* Title Bar */}
        {title && (
          <div className="border-b border-slate-100 px-4 py-3 flex items-center justify-between">
            <h2 className="text-base font-semibold text-neutral-950">{title}</h2>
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
        )}

        {/* Content */}
        <div className="flex-1 overflow-y-auto px-4 py-4">
          {children}
        </div>
      </div>
    </div>
  );
}