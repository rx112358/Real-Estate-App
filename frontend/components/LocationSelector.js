'use client';

import Link from 'next/link';
import { LOCATIONS } from '@/config/locations.config';

/**
 * LocationSelector Component
 * Simple horizontal scrollable location buttons
 * Mobile-friendly with optional dropdown for quick selection
 */
export default function LocationSelector({ currentLocation }) {
  return (
    <div className="bg-white border-b border-slate-100 sticky top-[61px] z-30">
      <div className="px-4 py-3 overflow-x-auto scrollbar-hide">
        <div className="flex gap-2 min-w-max">
          {LOCATIONS.map(location => (
            <Link
              key={location.id}
              href={`/properties/${location.id}`}
              className={`flex-shrink-0 px-4 py-2 rounded-full text-sm font-medium transition-colors active:scale-90 min-h-[44px] min-w-[44px] flex items-center justify-center whitespace-nowrap ${
                currentLocation === location.id
                  ? 'bg-neutral-950 text-white'
                  : 'bg-white border border-slate-200 text-slate-700 hover:border-slate-300'
              }`}
            >
              {location.name}
            </Link>
          ))}
        </div>
      </div>
      <style>{`
        .scrollbar-hide {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
        .scrollbar-hide::-webkit-scrollbar {
          display: none;
        }
      `}</style>
    </div>
  );
}