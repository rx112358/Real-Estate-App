'use client';

import { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { LOCATIONS } from '@/config/locations.config';

/**
 * LocationCarousel Component
 * 
 * Displays locations as a horizontal carousel with:
 * - Center item highlighted
 * - Definite end markers (start/end indicators)
 * - Smooth scrolling with snap points
 * - Mobile-friendly interaction
 */
export default function LocationCarousel({ currentLocation }) {
  const containerRef = useRef(null);
  const scrollContainerRef = useRef(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);
  const [centerIndex, setCenterIndex] = useState(0);

  // Find current location index on mount
  useEffect(() => {
    if (currentLocation) {
      const index = LOCATIONS.findIndex(loc => loc.id === currentLocation);
      if (index !== -1) {
        setCenterIndex(index);
        setTimeout(() => scrollToCenter(index), 100);
      }
    }
  }, [currentLocation]);

  const scrollToCenter = (index) => {
    if (!scrollContainerRef.current) return;
    
    const container = scrollContainerRef.current;
    const itemWidth = 120; // approximate width + gap
    const containerWidth = container.clientWidth;
    const scrollPosition = index * itemWidth - (containerWidth / 2 - itemWidth / 2);
    
    container.scrollTo({
      left: scrollPosition,
      behavior: 'smooth'
    });
  };

  const handleScroll = () => {
    if (!scrollContainerRef.current) return;
    
    const container = scrollContainerRef.current;
    const scrollLeft = container.scrollLeft;
    const scrollWidth = container.scrollWidth;
    const clientWidth = container.clientWidth;

    // Update scroll button visibility
    setCanScrollLeft(scrollLeft > 0);
    setCanScrollRight(scrollLeft < scrollWidth - clientWidth - 10);

    // Find center item
    const itemWidth = 120;
    const centerX = scrollLeft + clientWidth / 2;
    const newCenterIndex = Math.round(centerX / itemWidth - 0.5);
    setCenterIndex(Math.max(0, Math.min(newCenterIndex, LOCATIONS.length - 1)));
  };

  const scroll = (direction) => {
    if (!scrollContainerRef.current) return;
    const container = scrollContainerRef.current;
    const scrollAmount = 300;
    
    container.scrollBy({
      left: direction === 'left' ? -scrollAmount : scrollAmount,
      behavior: 'smooth'
    });
  };

  return (
    <div className="bg-white border-b border-slate-100 sticky top-[61px] z-30">
      <div className="px-2 py-3 flex items-center gap-2">
        {/* Left Arrow */}
        <button
          onClick={() => scroll('left')}
          disabled={!canScrollLeft}
          className="flex-shrink-0 p-2 text-slate-400 hover:text-slate-600 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
          aria-label="Scroll left"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </button>

        {/* Carousel Container */}
        <div
          ref={containerRef}
          className="flex-1 overflow-hidden"
        >
          <div
            ref={scrollContainerRef}
            onScroll={handleScroll}
            className="flex gap-2 overflow-x-auto scroll-smooth"
            style={{
              scrollBehavior: 'smooth',
              scrollSnapType: 'x mandatory',
            }}
          >
            {/* Start Marker */}
            <div className="flex-shrink-0 w-1 h-8 bg-slate-300 rounded-full self-center" title="Start" />

            {/* Location Items */}
            {LOCATIONS.map((location, index) => (
              <Link
                key={location.id}
                href={`/properties/${location.id}`}
                className={`flex-shrink-0 px-4 py-2 rounded-full text-sm font-medium transition-all min-h-[44px] min-w-fit flex items-center justify-center whitespace-nowrap scroll-snap-align-center ${
                  index === centerIndex
                    ? 'bg-neutral-950 text-white scale-110 shadow-md'
                    : 'bg-white border border-slate-200 text-slate-700 hover:border-slate-300'
                }`}
              >
                {location.name}
              </Link>
            ))}

            {/* End Marker */}
            <div className="flex-shrink-0 w-1 h-8 bg-slate-300 rounded-full self-center" title="End" />
          </div>
        </div>

        {/* Right Arrow */}
        <button
          onClick={() => scroll('right')}
          disabled={!canScrollRight}
          className="flex-shrink-0 p-2 text-slate-400 hover:text-slate-600 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
          aria-label="Scroll right"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </button>
      </div>
    </div>
  );
}
