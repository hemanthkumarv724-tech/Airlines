import React from 'react';
import { Check, AlertCircle, Luggage, Utensils, Armchair, RefreshCw } from 'lucide-react';
import { CabinClass } from '../types';
import { CABIN_IMAGE_ASSETS } from '../utils/destinationImages';
import { useLanguage } from '../context/LanguageContext';

export interface CabinFareSummary {
  available: boolean;
  startingFare: number | null;
  flightsCount: number;
}

interface CabinClassSelectorProps {
  selectedClass: CabinClass;
  onSelectClass: (cabinClass: CabinClass) => void;
  cabinFares?: Partial<Record<CabinClass, CabinFareSummary>>;
  isDemoData?: boolean;
  isLoading?: boolean;
  routeLabel?: string;
  hideUnavailable?: boolean;
}

const CABIN_OPTIONS: {
  id: CabinClass;
  title: string;
  description: string;
  services: { baggage: string; seat: string; dining: string; changes: string };
}[] = [
  {
    id: 'economy',
    title: 'Economy',
    description: 'Smart comfort for domestic and international journeys with essential inclusions.',
    services: {
      baggage: '15–23 kg check-in · 7 kg cabin',
      seat: 'Ergonomic seat with USB power',
      dining: 'Complimentary meal & beverage',
      changes: 'Changeable with standard fee',
    },
  },
  {
    id: 'premiumEconomy',
    title: 'Premium Economy',
    description: 'Wider leather seating, extra legroom, and priority boarding in a quieter cabin.',
    services: {
      baggage: '20–30 kg check-in · 10 kg cabin',
      seat: 'Extra legroom with footrest',
      dining: 'Enhanced meal & drink menu',
      changes: 'Reduced date change fee',
    },
  },
  {
    id: 'business',
    title: 'Business',
    description: 'Lie-flat privacy pods with lounge access and priority check-in from curb to gate.',
    services: {
      baggage: '35–40 kg check-in · 12 kg cabin',
      seat: 'Lie-flat pod & lounge access',
      dining: 'Multi-course cabin dining',
      changes: 'Flexible changes & support',
    },
  },
  {
    id: 'firstClass',
    title: 'First Class',
    description: 'Enclosed flagship suites designed for quiet rest, privacy, and attentive service.',
    services: {
      baggage: '50 kg check-in · 15 kg cabin',
      seat: 'Private suite & flagship lounge',
      dining: 'Dining on request',
      changes: 'Complimentary date changes',
    },
  },
];

export const CabinClassSelector: React.FC<CabinClassSelectorProps> = ({
  selectedClass,
  onSelectClass,
  cabinFares,
  isDemoData = true,
  isLoading = false,
  routeLabel,
  hideUnavailable = false,
}) => {
  const { formatPrice } = useLanguage();
  const visibleOptions = hideUnavailable && cabinFares
    ? CABIN_OPTIONS.filter((opt) => cabinFares[opt.id]?.available !== false)
    : CABIN_OPTIONS;

  const selectedFareInfo = cabinFares?.[selectedClass];
  const isSelectedUnavailable = Boolean(cabinFares && selectedFareInfo && !selectedFareInfo.available);

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex flex-wrap items-end justify-between gap-4 mb-5">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#0284C7] dark:text-sky-400">
            Ticket Classes
          </p>
          <h2 className="text-2xl sm:text-3xl font-bold text-[#0B1F3A] dark:text-white tracking-tight mt-0.5">
            Choose your cabin experience
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-1">
            {routeLabel
              ? `Starting fares per passenger for ${routeLabel} in Indian Rupees (₹).`
              : 'Select a cabin class to update the search form and refresh fares in Indian Rupees (₹).'}
            {isDemoData && (
              <span className="ml-2 font-semibold text-amber-700 dark:text-amber-300">· Demo Data</span>
            )}
          </p>
        </div>
      </div>

      {isSelectedUnavailable && (
        <div
          role="alert"
          className="mb-5 p-4 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-800 text-amber-900 dark:text-amber-100 text-xs sm:text-sm flex items-start gap-2.5"
        >
          <AlertCircle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
          <div>
            <strong className="font-bold">
              {CABIN_OPTIONS.find((c) => c.id === selectedClass)?.title} is unavailable on this route
            </strong>
            <span className="block text-xs mt-0.5 opacity-90">
              No flights with open seats were found in this cabin class for your current search. Please select another
              cabin class below or adjust your travel dates and airports.
            </span>
          </div>
        </div>
      )}

      <div className={`grid grid-cols-1 sm:grid-cols-2 ${visibleOptions.length >= 4 ? 'lg:grid-cols-4' : 'lg:grid-cols-3'} gap-5`}>
        {visibleOptions.map((option) => {
          const isSelected = selectedClass === option.id;
          const fareInfo = cabinFares?.[option.id];
          const unavailable = Boolean(cabinFares && fareInfo && !fareInfo.available);
          const asset = CABIN_IMAGE_ASSETS[option.id];

          return (
            <button
              key={option.id}
              type="button"
              onClick={() => onSelectClass(option.id)}
              aria-pressed={isSelected}
              className={`group text-left rounded-2xl overflow-hidden flex flex-col transition-all duration-200 cursor-pointer bg-white dark:bg-[#0F172A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0284C7] ${
                isSelected
                  ? 'border-2 border-[#0B1F3A] dark:border-sky-400 ring-2 ring-[#0B1F3A]/15 dark:ring-sky-400/25 shadow-lg'
                  : 'border border-slate-200 dark:border-slate-800 hover:border-[#0284C7] dark:hover:border-sky-500 shadow-sm'
              }`}
            >
              {/* Cabin photo */}
              <div className="relative aspect-[4/3] overflow-hidden bg-gradient-to-br from-[#0B1F3A] to-[#0284C7]">
                <img
                  src={asset.src}
                  srcSet={asset.srcSet}
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                  alt={asset.alt}
                  loading="lazy"
                  decoding="async"
                  className={`w-full h-full object-cover transition-transform duration-300 ${
                    isSelected ? 'scale-[1.03]' : 'group-hover:scale-105'
                  }`}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0B1F3A]/80 via-[#0B1F3A]/15 to-transparent" />

                <div className="absolute top-3 right-3">
                  {isSelected && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-[#0B1F3A] dark:bg-sky-400 text-white dark:text-[#0B1F3A] text-xs font-bold shadow">
                      <Check className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Selected</span>
                    </span>
                  )}
                </div>

                <div className="absolute bottom-3 left-4 right-4 text-white">
                  <h3 className="text-lg font-bold leading-tight">{option.title}</h3>
                </div>
              </div>

              {/* Body */}
              <div className="p-4 flex-1 flex flex-col justify-between gap-4 w-full">
                <div className="space-y-3">
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    {option.description}
                  </p>

                  <ul className="space-y-1.5 text-[11px] text-slate-600 dark:text-slate-400">
                    <li className="flex items-center gap-2">
                      <Luggage className="w-3.5 h-3.5 text-[#0284C7] shrink-0" />
                      <span>{option.services.baggage}</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Armchair className="w-3.5 h-3.5 text-[#0284C7] shrink-0" />
                      <span>{option.services.seat}</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Utensils className="w-3.5 h-3.5 text-[#0284C7] shrink-0" />
                      <span>{option.services.dining}</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <RefreshCw className="w-3.5 h-3.5 text-[#0284C7] shrink-0" />
                      <span>{option.services.changes}</span>
                    </li>
                  </ul>
                </div>

                {/* Fare footer */}
                <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-end justify-between gap-2 w-full">
                  <div>
                    {isLoading ? (
                      <span className="text-xs text-slate-500 dark:text-slate-400">Checking fares...</span>
                    ) : unavailable ? (
                      <span className="text-xs font-semibold text-amber-700 dark:text-amber-300">
                        Unavailable on route
                      </span>
                    ) : fareInfo?.startingFare ? (
                      <>
                        <span className="text-[11px] text-slate-500 dark:text-slate-400 block">
                          Starting from
                        </span>
                        <span className="text-lg font-bold text-[#0B1F3A] dark:text-sky-300 tabular-nums">
                          {formatPrice(fareInfo.startingFare)}
                        </span>
                      </>
                    ) : (
                      <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                        Select to check fares
                      </span>
                    )}
                  </div>

                  <span
                    className={`text-xs font-bold whitespace-nowrap ${
                      isSelected
                        ? 'text-[#0B1F3A] dark:text-sky-300'
                        : 'text-[#0284C7] dark:text-sky-400 group-hover:underline'
                    }`}
                  >
                    {isSelected ? 'Active class' : 'Select'}
                  </span>
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
};
