'use client';

import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { LOCATIONS } from '@/config/locations.config';

export default function HomePage() {
  const router = useRouter();

  const handleLocationSelect = (locationId) => {
    router.push(`/properties/${locationId}`);
  };

  return (
    <div className="min-h-screen bg-white flex flex-col">
      <Header />

      <main className="flex-grow w-full">
        {/* Hero Section */}
        <div className="bg-gradient-to-b from-slate-50 to-white px-4 py-12 md:py-20">
          <div className="max-w-7xl mx-auto">
            {/* Heading */}
            <div className="mb-8 md:mb-12 text-center">
              <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold text-neutral-950 mb-3">
                Find your home in Bangalore
              </h1>
              <p className="text-lg md:text-xl text-slate-600 max-w-2xl mx-auto">
                Discover premium properties across the city's best neighborhoods
              </p>
            </div>

            {/* Location Grid - Click to Navigate */}
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
              {LOCATIONS.map(location => (
                <button
                  key={location.id}
                  onClick={() => handleLocationSelect(location.id)}
                  className="group relative bg-white border-2 border-slate-100 hover:border-neutral-950 rounded-xl p-5 md:p-6 transition-all duration-200 active:scale-95 min-h-[120px] flex flex-col items-center justify-center text-center"
                >
                  {/* Circle Background */}
                  <div className="w-12 h-12 rounded-full bg-slate-100 group-hover:bg-neutral-950 transition-colors flex items-center justify-center mb-3 text-neutral-950 group-hover:text-white font-bold">
                    {location.abbreviation.charAt(0)}
                  </div>
                  
                  {/* Location Name */}
                  <h3 className="text-sm md:text-base font-semibold text-neutral-950 group-hover:text-neutral-900 transition-colors">
                    {location.name}
                  </h3>
                  
                  {/* Arrow */}
                  <svg className="w-4 h-4 text-slate-400 group-hover:text-neutral-950 transition-colors mt-2 group-hover:translate-x-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Alternative Quick Links Section */}
        <div className="bg-slate-50 px-4 py-12 md:py-16">
          <div className="max-w-7xl mx-auto">
            <h2 className="text-2xl font-bold text-neutral-950 mb-6 text-center">
              Quick Links
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Link href="/properties/jp_nagar" className="group bg-white border border-slate-100 hover:border-neutral-950 rounded-xl p-6 transition-all hover:shadow-sm">
                <div className="text-3xl font-bold text-neutral-950 mb-2">5K+</div>
                <p className="text-sm font-medium text-slate-600">Properties across Bangalore</p>
              </Link>
              <div className="bg-white border border-slate-100 rounded-xl p-6">
                <div className="text-3xl font-bold text-neutral-950 mb-2">95%</div>
                <p className="text-sm font-medium text-slate-600">Verified property listings</p>
              </div>
              <div className="bg-white border border-slate-100 rounded-xl p-6">
                <div className="text-3xl font-bold text-neutral-950 mb-2">24/7</div>
                <p className="text-sm font-medium text-slate-600">Support for property inquiries</p>
              </div>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}