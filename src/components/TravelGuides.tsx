import React from 'react';
import { Compass, BookOpen, ArrowRight, Clock, MapPin, Sparkles } from 'lucide-react';
import { TRAVEL_GUIDES } from '../data/mockData';

interface TravelGuidesProps {
  onSelectDestination?: (city: string) => void;
}

export const TravelGuides: React.FC<TravelGuidesProps> = ({ onSelectDestination }) => {
  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
      
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4 mb-10">
        <div>
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-amber-400/20 text-amber-300 border border-amber-400/40 text-xs font-bold uppercase tracking-wider mb-2">
            <Compass className="w-3.5 h-3.5" />
            <span>Curated Travel Inspiration</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-white uppercase italic">
            SkyWings Travel Guides & Insider Stories
          </h2>
        </div>
        <p className="text-xs sm:text-sm text-slate-300 max-w-md">
          Explore handcrafted itineraries, culinary secrets, and luxury stays across our most coveted destinations.
        </p>
      </div>

      {/* Guides Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {TRAVEL_GUIDES.map((guide) => (
          <div
            key={guide.id}
            className="backdrop-blur-2xl bg-white/10 border border-white/20 rounded-3xl overflow-hidden shadow-2xl flex flex-col justify-between hover:border-amber-400/60 transition-all duration-300 group"
          >
            {/* Image Container */}
            <div className="relative h-48 overflow-hidden">
              <img
                src={guide.imageUrl}
                alt={guide.title}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-transparent to-transparent" />
              
              <div className="absolute top-3 left-3 flex items-center space-x-1.5 px-2.5 py-1 rounded-full backdrop-blur-md bg-slate-900/70 border border-white/20 text-white text-[10px] font-bold">
                <MapPin className="w-3 h-3 text-amber-400" />
                <span>{guide.destination}</span>
              </div>

              <div className="absolute bottom-3 right-3 text-[10px] font-mono text-slate-300 flex items-center space-x-1 backdrop-blur-md bg-black/40 px-2 py-0.5 rounded">
                <Clock className="w-3 h-3 text-amber-400" />
                <span>{guide.readTime}</span>
              </div>
            </div>

            {/* Content */}
            <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
              <div>
                <div className="flex flex-wrap gap-1.5 mb-2">
                  {guide.tags.map((tag, idx) => (
                    <span
                      key={idx}
                      className="text-[9px] uppercase font-bold tracking-wider px-2 py-0.5 rounded bg-white/10 text-amber-300 border border-white/15"
                    >
                      {tag}
                    </span>
                  ))}
                </div>

                <h3 className="text-base font-bold text-white group-hover:text-amber-300 transition-colors leading-snug">
                  {guide.title}
                </h3>
                <p className="text-xs text-slate-300 mt-2 line-clamp-3 leading-relaxed">
                  {guide.snippet}
                </p>
              </div>

              <button
                onClick={() => onSelectDestination && onSelectDestination(guide.destination.split(',')[0])}
                className="pt-3 border-t border-white/10 flex items-center justify-between text-xs font-bold text-amber-400 hover:text-amber-300 transition-colors group-hover:translate-x-1 duration-200"
              >
                <span>Read Full Guide & Book</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

          </div>
        ))}
      </div>

    </section>
  );
};
